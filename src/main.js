import './style.scss';
import donutProducts from './products.mjs';

// ================================================
// Konstanter för uträkning relaterat till checkout
// ================================================
const VOLUME_DISCOUNT_THRESHOLD = 10;
const DISCOUNT_RATE = 0.1;
const WEEKEND_SURGE_RATE = 0.15;
const FREE_SHIPPING_THRESHOLD = 15;
const BASE_SHIPPING = 25; 
const SHIPPING_PERCENTAGE = 0.1;
const INVOICE_MAX_SUBTOTAL = 800;
const INACTIVITY_TIMEOUT = 15 * 60 * 1000;
const MONDAY_DISCOUNT_END_HOUR = 10;
const WEEKEND_FRIDAY_START_HOUR = 15;
const WEEKEND_MONDAY_END_HOUR = 3;

// ============================================
// State
// ============================================
const cart = [];
let filteredDonuts = Array.from(donutProducts);
let inactivityTimer;

// ============================================
// DOM Element
// ============================================
const products = document.querySelector('#productList');
const cartSection = document.querySelector('#cart');
const checkoutSummary = document.querySelector('#checkoutSummary');
const orderBtn = document.querySelector('#orderBtn');
const orderModal = document.querySelector('#orderModal');
const closeModalBtn = document.querySelector('#closeModalBtn');
const orderModalContent = document.querySelector('#orderModalContent');
const cardPaymentSection = document.querySelector('#cardPayment');
const invoicePaymentSection = document.querySelector('#invoicePayment');
const cardRadioBtn = document.querySelector('input[type="radio"].card');
const invoiceRadioBtn = document.querySelector('input[type="radio"].invoice');

// Formulärfälten i beställningssektionen
const formFields = {
  firstName: document.querySelector('#firstname'),
  lastName: document.querySelector('#lastname'),
  streetAddress: document.querySelector('#address'),
  postalCode: document.querySelector('#postalnumber'),
  city: document.querySelector('#city'),
  doorCode: document.querySelector('#doorcode'),
  email: document.querySelector('#email'),
  phoneNumber: document.querySelector('#phonenumber'),
  discountCode: document.querySelector('#discount'),
  socialNumber: document.querySelector('#socialnumber'),
  privacyConsent: document.querySelector('#privacyconsent')
};

// ============================================
// Validering i formulärfälten
// ============================================
const validationRules = {
  firstName: /^(?=(?:\p{L}.*){2,})\p{L}+(?:[-']\p{L}+)*$/u, // Minst 2 bokstäver och inga siffror
  lastName: /^(?=.{2,}$)[A-Za-zÅÄÖåäö]+(?:[ '-][A-Za-zÅÄÖåäö]+)*$/, // Samma som ovan
  streetAddress: /^[A-Za-zÅÄÖåäö\s.-]+ \d+[A-Za-z]?(?:\s?(lgh|LGH)\s?\d+)?$/, // Bokstäver följt av siffra och möjligen bokstav
  postalCode: /^\d{3}\s?\d{2}$/, // Svenskt postnummer -> 123 45
  city: /^(?=.{2,}$)[A-Za-zÅÄÖåäö]+(?:[ '-][A-Za-zÅÄÖåäö]+)*$/, // Minst 2 bokstäver, inga siffor
  doorCode: /^\d{0,10}$/, // siffor eller tomt fält
  email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/, // Standard för mail -> namn@mail.com
  phoneNumber: /^(\+46\s?|0)[1-9]\d{1,2}[-\s]?\d{2,3}[-\s]?\d{2,3}$/, // Svenskt telefonnummer -> +46 eller 07...
  discountCode: /^(MUNK10)?$/, // Rabattkod = MUNK10 (gör inget särskilt med korgen), eller lämnas tom
  socialNumber: /^(?:\d{2})?\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[-+]?\d{4}$/ // Svenskt personnummer 10 eller 12 siffror
};

// ============================================
// 🙏 Hjälpfunktioner
// ============================================
function isMondayMorningDiscount() { // kolla om måndagsrabatt är aktiv
  const now = new Date();
  const dayOfWeek = now.getDay(); 
  const hour = now.getHours();
  return dayOfWeek === 1 && hour < MONDAY_DISCOUNT_END_HOUR; // blir true om det är måndag OCH före 10.00
}

function isWeekendSurge() { // kolla om prisökning helger gäller
  const now = new Date();
  const dayOfWeek = now.getDay(); 
  const hour = now.getHours();
  
  if (dayOfWeek === 5 && hour >= WEEKEND_FRIDAY_START_HOUR) return true; // fredag kl.15 och framåt
  if (dayOfWeek === 6 || dayOfWeek === 0) return true; // hela lördag och söndag
  if (dayOfWeek === 1 && hour < WEEKEND_MONDAY_END_HOUR) return true; // måndag innan 03.00
  
  return false;
}

function getBasePrice(item) { // Startpris för donuts
  let price = item.price;
  
  if (isWeekendSurge()) {
    price = Math.ceil(price * (1 + WEEKEND_SURGE_RATE)); // lägg på 15% och runda upp om villkoren stämmer
  }
  
  return price;
}

function getDiscountedPrice(item) {  // räkna ut den slutgiltiga priset efter rabatt 
  let price = getBasePrice(item);
  
  const isMondayDiscount = isMondayMorningDiscount();
  const hasVolumeDiscount = item.amount >= VOLUME_DISCOUNT_THRESHOLD;
  
  if (isMondayDiscount || hasVolumeDiscount) { // dra 10% från priset om någon av dessa rabatter gäller (måndagsrabatt eller mer än 10 donuts)
    price = price * (1 - DISCOUNT_RATE);
  }

  return price;
}

// HTML av rabatterna dragna

function getPriceDisplayHTML(item, basePrice, effectivePrice, isCompact = false) {
  const isMondayDiscount = isMondayMorningDiscount();
  const hasVolumeDiscount = item.amount >= VOLUME_DISCOUNT_THRESHOLD;
  
  if (isMondayDiscount && hasVolumeDiscount) {
    return `
      <span style="text-decoration: line-through;">${basePrice} SEK</span> 
      ${effectivePrice.toFixed(2)} SEK 
      <span style="color: #28a745; ${isCompact ? 'font-size: 0.9em;' : 'font-weight: bold;'}">
        ${isCompact ? '(10% rabatt)' : '(10% rabatt!)'}
      </span>
    `;
  } else if (isMondayDiscount) {
    return `
      <span style="text-decoration: line-through;">${basePrice} SEK</span> 
      ${effectivePrice.toFixed(2)} SEK 
      <span style="color: #28a745; ${isCompact ? 'font-size: 0.9em;' : 'font-weight: bold;'}">
        ${isCompact ? '(Måndagsrabatt)' : '(Måndagsrabatt 10%!)'}
      </span>
    `;
  } else if (hasVolumeDiscount) {
    return `
      <span style="text-decoration: line-through;">${basePrice} SEK</span> 
      ${effectivePrice.toFixed(2)} SEK
      ${isCompact ? '' : '<span style="color: #28a745; font-weight: bold;">(10% rabatt!)</span>'}
    `;
  } else {
    return `${basePrice} SEK`;
  }
}

// ============================================
// 🛒 FUNKTIONER för varukorg 🛒
// ============================================
function getCartAmount(productId) { // hur många specifika donuts i varukorgen
  const cartItem = cart.find(item => item.id === productId);
  return cartItem ? cartItem.amount : 0;
}

function getCartTotal() { // subtotal av varukorg innan frakt
  return cart.reduce((sum, item) => {
    const effectivePrice = getDiscountedPrice(item);
    return sum + effectivePrice * item.amount;
  }, 0);
}

function getTotalItemCount() { // tot antal donuts
  return cart.reduce((sum, item) => sum + item.amount, 0);
}

function calculateShipping(subtotal, totalItems) { // baserat på order tot, räkna ut frakt
  if (totalItems >= FREE_SHIPPING_THRESHOLD) { // om 15 eller mer -> fri frakt
    return 0;
  }
  return BASE_SHIPPING + (subtotal * SHIPPING_PERCENTAGE); // annars 25kr + 10% av subtotalen
}

function getOrderTotals() { // summera totalen i varukorgen
  const subtotal = getCartTotal();
  const totalItems = getTotalItemCount();
  const shipping = calculateShipping(subtotal, totalItems);
  const total = subtotal + shipping;
  return { subtotal, totalItems, shipping, total }; // returnerar ett objekt
}

// lägg till och ta bort MASTERFUNKTION

function updateCartItem(productId, change) {
  const product = donutProducts.find(p => p.id === productId); // hitta donut
  if (!product) return; // om ej finns, avbryt

  const cartItem = cart.find(item => item.id === productId); // kolla om donut finns i varukorg

  if (cartItem) { // om finns, uppdatera antal
    cartItem.amount += change;
    if (cartItem.amount <= 0) { // om 0 eller lägre, ta bort
      const index = cart.indexOf(cartItem);
      cart.splice(index, 1);
    }
  } else if (change > 0) { // om ej i varukorg, lägg till
    cart.push({ ...product, amount: change });
  }

  // --- Uppdaterar beroende på vad som finns i varukorg --- //

  updateProductInput(productId);
  printCart();
  displayCheckoutSummary();
  checkInvoiceEligibility();
  resetInactivityTimer();
}

function updateProductInput(productId) { // Uppdaterar input under varje produkt
  const input = document.querySelector(`#amount-${productId}`);
  if (input) {
    input.value = getCartAmount(productId);
  }
}

// ============================================
// 🛒 RENDERING av produkt i varukorg 🛒
// ============================================
function createCartItemHTML(item) {
  const basePrice = getBasePrice(item);
  const effectivePrice = getDiscountedPrice(item);
  const itemSum = effectivePrice * item.amount;
  const priceDisplay = getPriceDisplayHTML(item, basePrice, effectivePrice);
  
  return `
    <div class="cartItem">
      <div class="cartImageWrapper">
        <img src="${item.image}" alt="${item.alt}" class="cartItemImage" />
      </div>
      <div class="cartItemWrapper">
        <div class="cartItemDetails">
          <h3>${item.name}</h3>
          <h4 class="cartItemPrice">${priceDisplay}</h4>
          <p class="cartItemCategory"><strong>Typ: </strong>${item.category}</p>
          <p class="cartItemQuantity"><span class="subHeadingCart">Antal:</span> ${item.amount}</p>
          <p class="cartItemSum"><strong>Summa: </strong>${itemSum.toFixed(2)} SEK</p> 
          <div class="cartControls">
            <button class="cartDecrease" data-id="${item.id}">−</button>
            <label class="cartAmount">${item.amount}</label>
            <button class="cartIncrease" data-id="${item.id}">+</button>
          </div> 
        </div>
      </div>
    </div>
  `;
}

function printCart() { // Varukorgen
  if (cart.length === 0) {
    cartSection.innerHTML = '<p class="emptyCart">Varukorgen är tom.</p>'; // om varukorgen är tom
    return;
  }

  cartSection.innerHTML = cart.map(createCartItemHTML).join(''); // skapar html för varje produkt, gör dem till en string

  const { subtotal, totalItems, shipping, total } = getOrderTotals(); // totalen
  const itemsRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totalItems); // antal produkter till fri frakt 
  
  const shippingMessage = shipping === 0 
    ? '<span>Fri frakt</span>' 
    : itemsRemaining > 0 
      ? `${shipping.toFixed(2)} SEK <span class="untilFreeShipping">(Köp ${itemsRemaining} till för fri frakt!)</span>`
      : `${shipping.toFixed(2)} SEK`;

  // total section    
  cartSection.innerHTML += `
    <div class="cartTotal">
      <p><strong>Delsumma:</strong> ${subtotal.toFixed(2)} SEK</p>
      <p><strong>Frakt:</strong> ${shippingMessage}</p>
      <h3 class="totalCart">Totalt: ${total.toFixed(2)} SEK</h3>
    </div>
  `;
}

// ============================================
// Evenlisteners för plus och minus knapp 
// - VARUKORG 
// ============================================
cartSection.addEventListener('click', function (e) {
  const btn = e.target.closest('button'); // hitta knapp som klickats
  if (!btn) return; // om inget klickats, avbryt

  const id = Number(btn.dataset.id); // hitta id
  if (!id) return; // hittar inget id, avbryt

  if (btn.classList.contains('cartIncrease')) { //om plus, öka
    updateCartItem(id, 1);
  } else if (btn.classList.contains('cartDecrease')) { // om minus, minska
    updateCartItem(id, -1);
  }
});

// ============================================
// Checkout överblick
// ============================================
function displayCheckoutSummary() { 
  if (!checkoutSummary) return;  // om inget element finns, avbryt
  
  if (cart.length === 0) {
    checkoutSummary.innerHTML = '<p>Varukorgen är tom.</p>'; // om varukorg är tom
    return;
  }

  const isMondayDiscount = isMondayMorningDiscount(); // leta måndag rabatt
// Summary av varukorg i checkout
  const itemsHTML = cart.map(item => {
    const basePrice = getBasePrice(item);
    const effectivePrice = getDiscountedPrice(item);
    const itemSum = effectivePrice * item.amount;
    const priceDisplay = getPriceDisplayHTML(item, basePrice, effectivePrice, true);
    
    return `
      <div class="checkoutItem">
        <p><strong>${item.name}</strong> x ${item.amount}</p>
        <p>${priceDisplay}</p>
        <p>Summa: ${itemSum.toFixed(2)} SEK</p>
      </div>
    `;
  }).join('');

  const { subtotal, shipping, total } = getOrderTotals();

  const mondayBanner = isMondayDiscount ? 
    '<p class="mondayDiscountBanner">Måndagsrabatt aktiv! 10% på alla munkar innan kl 10:00!</p>' 
    : '';
// summering i checkout
  checkoutSummary.innerHTML = `
    <h3>Ordersammanfattning</h3>
    ${mondayBanner}
    ${itemsHTML}
    <div class="checkoutTotals">
      <p><strong>Delsumma:</strong> ${subtotal.toFixed(2)} SEK</p>
      <p><strong>Frakt:</strong> ${shipping === 0 ? 'Gratis!' : `${shipping.toFixed(2)} SEK`}</p>
      <h3>Totalt: ${total.toFixed(2)} SEK</h3>
    </div>
  `;
}

// ============================================
// Om faktura är möjlig
// ============================================
function checkInvoiceEligibility() {
  const subtotal = getCartTotal();
  const invoiceLabel = document.querySelector('label[for="invoice"]');
  const messageElement = document.querySelector('.invoiceDisabledMessage');
  
  const isDisabled = subtotal >= INVOICE_MAX_SUBTOTAL; // om knappen ska bli inaktiv
  
  invoiceRadioBtn.disabled = isDisabled; // om villkor stämmer, disabled
  
  if (isDisabled && invoiceRadioBtn.checked) { // switcha tillbaka om faktura va vald
    cardRadioBtn.checked = true;
    invoicePaymentSection?.classList.add('hidden'); //gömmer faktura
    cardPaymentSection?.classList.remove('hidden'); // visar kort
  }
  
  if (invoiceLabel) {
    invoiceLabel.style.opacity = isDisabled ? '0.5' : '1'; // om inaktiv, utgråad, annars full opacitet
    invoiceLabel.style.cursor = isDisabled ? 'not-allowed' : 'pointer'; // ej klickbar, klickbar
  }
  
  if (messageElement) { // visa och göm varning/meddelande
    if (isDisabled) {
      messageElement.textContent = 'Faktura är inte tillgänglig för ordrar över 800 SEK (exkl. frakt)';
      messageElement.classList.add('show');
    } else {
      messageElement.classList.remove('show');
    }
  }
}

// ============================================
// Filter-funktioner
// ============================================
function filterByCategory(category) {
  filteredDonuts = category === 'all' // om kategori = alla -> visa hela arrayen
    ? Array.from(donutProducts)
    : donutProducts.filter(p => p.category === category); // annars visa utefter kategori
  
  printProducts();
  resetSortRadios();
}

function resetSortRadios() {
  document.querySelectorAll('#sortSection input[name="sort"]').forEach(radio => { // sortering rensas när filtrering ändras
    radio.checked = false;
  });
}

// ============================================
// Sorteringsfunktioner
// ============================================
const sortComparisons = { // jämföringsfunktioner baserat på namn, pris, rating och kategori
  nameAZ: (a, b) => a.name.localeCompare(b.name),
  nameZA: (a, b) => b.name.localeCompare(a.name),
  priceLowHigh: (a, b) => a.price - b.price,
  priceHighLow: (a, b) => b.price - a.price,
  ratingHighLow: (a, b) => b.rating - a.rating,
  ratingLowHigh: (a, b) => a.rating - b.rating,
  categoryAZ: (a, b) => a.category.localeCompare(b.category),
  categoryZA: (a, b) => b.category.localeCompare(a.category)
};

function sortProducts(compareFn) { // sorterar produkterna
  filteredDonuts.sort(compareFn); // sorteringsfunktion
  printProducts();
}

function resetSorting() { // resetar sortering
  filteredDonuts = Array.from(donutProducts);
  printProducts();
  resetSortRadios();
}

// ============================================
// 🍩 Rendering av donuts (productCard) 🍩
// ============================================
function createProductCardHTML(product) {
  const amount = getCartAmount(product.id); //antal
  const displayPrice = getBasePrice(product); //pris
  
  // HTML-strukturen av productCard
  return `
    <div class="productCard">
      <img src="${product.image}" alt="${product.alt}" />
      <h2>${product.name}</h2>
      <p><span class="categoryText">${product.category}</span></p>
      <p><span class="priceText">${displayPrice} SEK</span></p>
      <p>Betyg: <span class="ratingStars">${'★'.repeat(product.rating)}</span></p>
      <button class="addToCartBtn" data-id="${product.id}">Lägg i kundvagn</button>
      <p>
        <button class="decrease" data-id="${product.id}">-</button>
        <input type="number" id="amount-${product.id}" value="${amount}" disabled>
        <button class="increase" data-id="${product.id}">+</button>
      </p>
    </div>
  `;
}

function printProducts() { // renderar produkterna på sidan
  products.innerHTML = filteredDonuts.map(createProductCardHTML).join('');
  attachProductEventListeners(); // gägg
}
// pop up när man lägger till i varukorg
function showAddedToCartPopup(button) { 
  const popup = document.createElement('div');
  popup.className = 'addedToCartPopup';
  popup.textContent = 'Tillagd i kundvagn!';
  
  // Lägger in pop-up
  button.parentElement.insertBefore(popup, button);
  
  // Triggar animation
  setTimeout(() => popup.classList.add('show'), 10);
  
  // ta bort
  setTimeout(() => {
    popup.classList.remove('show');
    setTimeout(() => popup.remove(), 300);
  }, 1500);
}
// interaktiva element med eventlisteners
function attachProductEventListeners() {
  products.querySelectorAll('.addToCartBtn').forEach(btn => { // hitta add to cart buttons, loopa igenom 
    btn.addEventListener('click', (e) => {
      const productId = Number(e.currentTarget.dataset.id);
      updateCartItem(productId, 1); // lägger till 1
      showAddedToCartPopup(e.currentTarget); // pop-up visas
    });
  });

  products.querySelectorAll('.increase').forEach(btn => { // hitta add plus button
    btn.addEventListener('click', (e) => { // click-event
      const productId = Number(e.currentTarget.dataset.id);
      updateCartItem(productId, 1); // lägger till 1
      showAddedToCartPopup(e.currentTarget); // pop up visas
    });
  });

  products.querySelectorAll('.decrease').forEach(btn => { // hitta minus button
    btn.addEventListener('click', (e) => { // click-event
      const productId = Number(e.currentTarget.dataset.id);
      updateCartItem(productId, -1); // ta bort 1
    });
  });
}

// ============================================
// Valideringsfunktioner
// ============================================
function validateField(field, regex) {
  const isValid = regex.test(field.value); // testa input värdet med regex villkor
  field.nextElementSibling?.classList.toggle('hidden', isValid); // visar eller tar bort error meddelande
  return isValid; // returnera true eller false
}

function validatePrivacy() {
  const isValid = formFields.privacyConsent.checked; // kolla om checkboc är ifylld
  formFields.privacyConsent.nextElementSibling?.classList.toggle('hidden', isValid); // visa eller dölj error
  return isValid; // returnera true eller false
}

function checkAllFieldsValid() { // kolla om all validering e okej 
  const validations = [ // kolla individuellt
    validateField(formFields.firstName, validationRules.firstName),
    validateField(formFields.lastName, validationRules.lastName),
    validateField(formFields.streetAddress, validationRules.streetAddress),
    validateField(formFields.postalCode, validationRules.postalCode),
    validateField(formFields.city, validationRules.city),
    validateField(formFields.doorCode, validationRules.doorCode),
    validateField(formFields.email, validationRules.email),
    validateField(formFields.phoneNumber, validationRules.phoneNumber),
    validateField(formFields.discountCode, validationRules.discountCode),
    validateField(formFields.socialNumber, validationRules.socialNumber),
    validatePrivacy()
  ];

  const allValid = validations.every(v => v); // om ovan är 100% true, returnerar denna true
  orderBtn.toggleAttribute('disabled', !allValid); // enable/disable
}

// ============================================
// Byta mellan kort och faktura
// ============================================
function toggleInvoiceOrCardPayment(e) {
  const isInvoice = e.target.value === 'invoice';
  invoicePaymentSection?.classList.toggle('hidden', !isInvoice); // visa faktura göm kort
  cardPaymentSection?.classList.toggle('hidden', isInvoice); // visa kort göm faktura
}

// ============================================
// Rensa order och formulär
// ============================================
function clearOrderAndForm() { // tömmer varukorg
  cart.length = 0;
  
  printCart(); // uppdaterar rendering
  displayCheckoutSummary(); // och dess sammanfattning
  
  donutProducts.forEach(product => updateProductInput(product.id)); // reseta till 0
  
  // Rensa formulär
  Object.values(formFields).forEach(field => {
    if (field.type === 'checkbox') {
      field.checked = false; // uncheck
    } else {
      field.value = ''; // töm värdet
    }
  });
  
  document.querySelectorAll('.error').forEach(error => { // göm error meddelanden
    error.classList.add('hidden');
  });
  
  orderBtn.setAttribute('disabled', 'true'); // inaktivera order knapp
  
  if (cardRadioBtn) cardRadioBtn.checked = true; // gå tillbaka till kortbetalning, first state
  if (invoiceRadioBtn) invoiceRadioBtn.checked = false;
  
  cardPaymentSection?.classList.remove('hidden');
  invoicePaymentSection?.classList.add('hidden');
}

// ============================================
// ⏰ Timer för inaktivitet ⏰
// ============================================
function resetInactivityTimer() {
  clearTimeout(inactivityTimer);
  
  if (cart.length > 0) { // startar om varor ligger i korgen
    inactivityTimer = setTimeout(() => {
      cart.length = 0;
      
      printCart();
      displayCheckoutSummary();
      
      donutProducts.forEach(product => updateProductInput(product.id));
      
      cartSection.innerHTML = '<p class="emptyCart timeout-message">Du väntade för länge med att göra en beställning, varukorgen tömdes.</p>'; // visas i varukorg
      
      if (checkoutSummary) {
        checkoutSummary.innerHTML = '<p class="timeout-message">Du väntade för länge, varukorgen tömdes.</p>'; // visas i checkout
      }
      
      clearTimeout(inactivityTimer); // rensa timer
    }, INACTIVITY_TIMEOUT);
  }
}

function stopInactivityTimer() { // stoppar om order lagts
  clearTimeout(inactivityTimer);
}

// ============================================
// Pop-up efter order
// ============================================
function showOrderModal() {
  const { subtotal, shipping, total } = getOrderTotals(); // få det totala beloppet
  // HTML-struktur
  const orderSummaryHTML = `
    <div class="orderSummary">
      <h3>Ordersammanfattning</h3>
      ${cart.map(item => { // loop
        const effectivePrice = getDiscountedPrice(item);  // slut-pris efter ev. rabatt
        const itemSum = effectivePrice * item.amount; // pris plus totalen
        return `
          <div class="orderItem">
            <p><strong>${item.name}</strong> x ${item.amount}</p>
            <p>${itemSum.toFixed(2)} SEK</p>
          </div>
        `;
      }).join('')}
      <div class="orderTotals">
        <p><strong>Delsumma:</strong> ${subtotal.toFixed(2)} SEK</p>
        <p><strong>Frakt:</strong> ${shipping === 0 ? 'Gratis!' : `${shipping.toFixed(2)} SEK`}</p>
        <h3>Totalt: ${total.toFixed(2)} SEK</h3>
      </div>
      <div class="deliveryInfo">
        <p><strong>Beräknad leveranstid: 1-2 dagar</strong></p>
      </div>
    </div>
  `;
  
  orderModalContent.innerHTML = orderSummaryHTML; // HTML till modalen
  orderModal.classList.remove('hidden'); // visar modalen
}

// ============================================
// 📢 Event listeners Setup 📢
// ============================================
function setupEventListeners() {
  // Filtreringsknappar
  const filterButtons = {
    '#filterAllBtn': 'all',
    '#filterTraditionalBtn': 'Traditionell',
    '#filterGlazedBtn': 'Glaserad',
    '#filterFilledBtn': 'Fylld'
  };
  
  Object.entries(filterButtons).forEach(([selector, category]) => { // konvertera till array
    document.querySelector(selector)?.addEventListener('click', () => filterByCategory(category)); 
  });

  // Sorteringsknappar
  const sortButtons = {
    '#sortNameAZBtn': 'nameAZ',
    '#sortNameZABtn': 'nameZA',
    '#sortPriceLowToHighBtn': 'priceLowHigh',
    '#sortPriceHighToLowBtn': 'priceHighLow',
    '#sortRatingHighToLowBtn': 'ratingHighLow',
    '#sortRatingLowToHighBtn': 'ratingLowHigh',
    '#sortCategoryAZBtn': 'categoryAZ',
    '#sortCategoryZABtn': 'categoryZA'
  };
  
  Object.entries(sortButtons).forEach(([selector, sortType]) => { // konvertera till array
    document.querySelector(selector)?.addEventListener('click', () => sortProducts(sortComparisons[sortType])); // leta upp sorteringsfunktion
  });
  
  document.querySelector('#resetSortBtn')?.addEventListener('click', resetSorting);
  
  // Formulär validering
  Object.values(formFields).forEach(field => { // ta ut värdet, loopa och validera
    field?.addEventListener('change', checkAllFieldsValid);
  });
  
  // Betalningssätt toggle
  cardRadioBtn?.addEventListener('change', toggleInvoiceOrCardPayment); // visa och göm rätt formulär
  invoiceRadioBtn?.addEventListener('change', toggleInvoiceOrCardPayment);
  
  // Rensa order knapp
  document.querySelector('#clearOrderAndForm')?.addEventListener('click', clearOrderAndForm);
  
  // Lägg beställning knapp
  orderBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    showOrderModal(); // visa pop up efter order
    stopInactivityTimer(); // stoppa timer
  });
  
  // Stäng pop-up
  closeModalBtn?.addEventListener('click', () => orderModal.classList.add('hidden')); // vid tryck på X, pop-up göms
  orderModal?.addEventListener('click', (e) => {
    if (e.target === orderModal) {
      orderModal.classList.add('hidden'); // om man trycker utanför ruta, stängs
    }
  });
  
  // Inaktivitet 
  ['click', 'keypress', 'mousemove', 'scroll'].forEach(event => {
    document.addEventListener(event, resetInactivityTimer);
  });
}

// ============================================
// Init
// ============================================
function initialize() {
  setupEventListeners();
  printProducts();
  
  // Set default betalssätt
  if (cardRadioBtn) {
    cardRadioBtn.checked = true;
    cardPaymentSection?.classList.remove('hidden'); // kort default
    invoicePaymentSection?.classList.add('hidden');
  }
  
  // Beställningsknapp inaktiverad, default
  orderBtn?.setAttribute('disabled', 'true');
}

// Start the application
initialize();