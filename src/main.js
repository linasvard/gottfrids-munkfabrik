import './style.scss';
import donutProducts from './products.mjs';

// ============================================
// State
// ============================================
const cart = [];
let filteredDonuts = Array.from(donutProducts);

// ============================================
// DOM element
// ============================================
const products = document.querySelector('#productList');
const cartSection = document.querySelector('#cart');

// ============================================
// Cart funktioner
// ============================================
function getCartAmount(productId) {
  const cartItem = cart.find(item => item.id === productId);
  return cartItem ? cartItem.amount : 0;
}

function getDiscountedPrice(item) {
  const discountThreshold = 10;
  const volumeDiscountRate = 0.1; // 10%
  const mondayDiscountRate = 0.1; // 10%
  
  // Start with base price (which includes weekend surge if applicable)
  let price = getBasePrice(item);
  
  const isMondayDiscount = isMondayMorningDiscount();
  const hasVolumeDiscount = item.amount >= discountThreshold;
  
  // Apply discount (only one)
  if (isMondayDiscount || hasVolumeDiscount) {
    price = price * (1 - 0.1); // 10% off
  }

  return price;
}

// ============================================
// Shipping calculation
// ============================================
function calculateShipping(subtotal, totalItems) {
  const freeShippingThreshold = 15;
  
  if (totalItems >= freeShippingThreshold) {
    return 0; // Free shipping
  }
  
  const baseShipping = 25;
  const percentageShipping = subtotal * 0.1;
  return baseShipping + percentageShipping;
}

function getTotalItemCount() {
  return cart.reduce((sum, item) => sum + item.amount, 0);
}

// =============================================
// Lägger till och uppdaterar varukorgen
// =============================================

function updateCartItem(productId, change) {
  const product = donutProducts.find(p => p.id === productId);
  if (!product) return;

  const cartItem = cart.find(item => item.id === productId);

  if (cartItem) {
    cartItem.amount += change;
    if (cartItem.amount <= 0) {
      const index = cart.indexOf(cartItem);
      cart.splice(index, 1);
    }
  } else if (change > 0) {
    cart.push({ ...product, amount: change });
  }

  updateProductInput(productId);
  printCart();
  displayCheckoutSummary();
  checkInvoiceEligibility();
  
  // Reset
  resetInactivityTimer();
}


// =============================================
// Uppdaterar antalet i inputfältet
// =============================================

function updateProductInput(productId) {
  const input = document.querySelector(`#amount-${productId}`);
  if (input) {
    input.value = getCartAmount(productId);
  }
}


// =============================================
// Rendering av produkter i varukorg
// ============================================= 

function createCartItemHTML(item) {
  const isMondayDiscount = isMondayMorningDiscount();
  const basePrice = getBasePrice(item); // This includes weekend surge
  const effectivePrice = getDiscountedPrice(item);
  const itemSum = effectivePrice * item.amount;
  const hasVolumeDiscount = item.amount >= 10;
  
  let priceDisplay = '';
  
  if (isMondayDiscount && hasVolumeDiscount) {
    // Both would apply, but customer only gets one
    priceDisplay = `
      <span style="text-decoration: line-through;">${basePrice} SEK</span> 
      ${effectivePrice.toFixed(2)} SEK 
      <span style="color: #28a745; font-weight: bold;">
        (10% rabatt!)
      </span>
    `;
  } else if (isMondayDiscount) {
    // Only Monday discount
    priceDisplay = `
      <span style="text-decoration: line-through;">${basePrice} SEK</span> 
      ${effectivePrice.toFixed(2)} SEK 
      <span style="color: #28a745; font-weight: bold;">
        (Måndagsrabatt 10%!)
      </span>
    `;
  } else if (hasVolumeDiscount) {
    // Only volume discount
    priceDisplay = `
      <span style="text-decoration: line-through;">${basePrice} SEK</span> 
      ${effectivePrice.toFixed(2)} SEK 
      <span style="color: #28a745; font-weight: bold;">
        (10% rabatt!)
      </span>
    `;
  } else {
    // No discount - just show the base price (with surge included)
    priceDisplay = `${basePrice} SEK`;
  }
  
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

function getCartTotal() {
  return cart.reduce((sum, item) => {
    const effectivePrice = getDiscountedPrice(item);
    return sum + effectivePrice * item.amount;
  }, 0);
}

cartSection.addEventListener('click', function (e) {
  const btn = e.target.closest('button');
  if (!btn) return;

  const id = Number(btn.dataset.id);
  if (!id) return;

  if (btn.classList.contains('cartIncrease')) {
    updateCartItem(id, 1);
  }

  if (btn.classList.contains('cartDecrease')) {
    updateCartItem(id, -1);
  }

  if (btn.classList.contains('cartRemove')) {
    removeCartItem(id);
  }
});

function printCart() {
  // Tom varukorg
  if (cart.length === 0) {
    cartSection.innerHTML = '<p class="emptyCart">Varukorgen är tom.</p>';
    return;
  }

  // Rendera produkter
  cartSection.innerHTML = cart.map(createCartItemHTML).join('');

  // Calculate totals
  const subtotal = getCartTotal();
  const totalItems = getTotalItemCount();
  const shipping = calculateShipping(subtotal, totalItems);
  const total = subtotal + shipping;

  // TOTALSUMMA MED FRAKT
  const itemsRemaining = Math.max(0, 15 - totalItems);
  const shippingMessage = shipping === 0 
    ? '<span">Fri frakt! </span>' 
    : itemsRemaining > 0 
      ? `${shipping.toFixed(2)} SEK <span style="color: #666; font-size: 0.9em;">(Köp ${itemsRemaining} till för fri frakt!)</span>`
      : `${shipping.toFixed(2)} SEK`;

  cartSection.innerHTML += `
    <div class="cartTotal">
      <p><strong>Delsumma:</strong> ${subtotal.toFixed(2)} SEK</p>
      <p><strong>Frakt:</strong> ${shippingMessage}</p>
      <h3 class="totalCart">Totalt: ${total.toFixed(2)} SEK</h3>
    </div>
  `;
}




// ===============================
// Specielfunktion rabatt måndagar
// ===============================

const mondayDateTest = new Date(2026, 1, 2, 9, 0); // Måndag 3 feb 9.00

function isMondayMorningDiscount() {
  const now = new Date();
  const dayOfWeek = now.getDay(); 
  const hour = now.getHours();
  
  return dayOfWeek === 1 && hour < 10; // Måndag före 10.00
}

function applyMondayDiscount(price) {
  if (isMondayMorningDiscount()) {
    return price * 0.9; // 10% off
  }
  return price;
}

// ===============================
// Helgpåslag gömt för kunden
// ===============================

const fridayDateTest = new Date(2026, 1, 6, 15, 0); // Fredag 6 feb 15.00

function isWeekendSurge() {
  const now = new Date(2026, 1, 6, 15, 0);
  const dayOfWeek = now.getDay(2026, 1, 2, 1, 0); 
  const hour = now.getHours();
  
  // Fredag (15:00) till måndag (03:00)
  if (dayOfWeek === 5 && hour >= 15) return true; // Fredan from 15.00
  if (dayOfWeek === 6) return true; // Hela lördagen
  if (dayOfWeek === 0) return true; // Hela söndagen
  if (dayOfWeek === 1 && hour < 3) return true; // Måndag före 15.00
  
  return false;
}

function getBasePrice(item) {
  let price = item.price;
  
  // Lägg på helgpåslag (gömd från kunden)
  if (isWeekendSurge()) {
    price = Math.ceil(price * 1.15); // 15% ökning, avrunda upp till närmasr heltal
  }
  
  return price;
}

// ============================================
// Checkout Summary ==========================
// ============================================
function displayCheckoutSummary() {
  const checkoutSummary = document.querySelector('#checkoutSummary'); 
  
  if (!checkoutSummary) return;
  
  if (cart.length === 0) {
    checkoutSummary.innerHTML = '<p>Varukorgen är tom.</p>';
    return;
  }

  const isMondayDiscount = isMondayMorningDiscount();

  const itemsHTML = cart.map(item => {
    const basePrice = getBasePrice(item); // Includes weekend surge
    const effectivePrice = getDiscountedPrice(item);
    const itemSum = effectivePrice * item.amount;
    const hasVolumeDiscount = item.amount >= 10;
    
    let priceDisplay = '';
    
    if (isMondayDiscount && hasVolumeDiscount) {
      priceDisplay = `
        <span style="text-decoration: line-through;">${basePrice} SEK</span> 
        ${effectivePrice.toFixed(2)} SEK 
        <span style="color: #28a745; font-size: 0.9em;">(10% rabatt)</span>
      `;
    } else if (isMondayDiscount) {
      priceDisplay = `
        <span style="text-decoration: line-through;">${basePrice} SEK</span> 
        ${effectivePrice.toFixed(2)} SEK 
        <span style="color: #28a745; font-size: 0.9em;">(Måndagsrabatt)</span>
      `;
    } else if (hasVolumeDiscount) {
      priceDisplay = `
        <span style="text-decoration: line-through;">${basePrice} SEK</span> 
        ${effectivePrice.toFixed(2)} SEK
      `;
    } else {
      priceDisplay = `${basePrice} SEK`;
    }
    
    return `
      <div class="checkoutItem">
        <p><strong>${item.name}</strong> x ${item.amount}</p>
        <p>${priceDisplay}</p>
        <p>Summa: ${itemSum.toFixed(2)} SEK</p>
      </div>
    `;
  }).join('');

  const subtotal = getCartTotal();
  const totalItems = getTotalItemCount();
  const shipping = calculateShipping(subtotal, totalItems);
  const total = subtotal + shipping;

  const mondayBanner = isMondayDiscount ? 
    '<p style="background-color: #d4edda; padding: 10px; border-radius: 5px; color: #155724; font-weight: bold; margin-bottom: 10px;"> Måndagsrabatt aktiv! 10% på alla munkar innan kl 10:00!</p>' 
    : '';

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
// Filter funktioner
// ============================================
function uncheckRadio(radio) {
  radio.checked = false;
}

function resetSortRadios() {
  const radios = document.querySelectorAll('#sortSection input[name="sort"]');
  radios.forEach(uncheckRadio);
}

function filterByCategory(category) {
  if (category === 'all') {
    filteredDonuts = Array.from(donutProducts);
  } else {
    filteredDonuts = donutProducts.filter(function matchesCategory(p) {
      return p.category === category;
    });
  }
  printProducts();
  resetSortRadios();
}

// ============================================
// Sorteringsfunktioner
// ============================================
function sortProducts(compareFn) {
  filteredDonuts.sort(compareFn);
  printProducts();
}

function compareNameAZ(a, b) {
  return a.name.localeCompare(b.name);
}

function compareNameZA(a, b) {
  return b.name.localeCompare(a.name);
}

function comparePriceLowHigh(a, b) {
  return a.price - b.price;
}

function comparePriceHighLow(a, b) {
  return b.price - a.price;
}

function compareRatingHighLow(a, b) {
  return b.rating - a.rating;
}

function compareRatingLowHigh(a, b) {
  return a.rating - b.rating;
}

function compareCategoryAZ(a, b) {
  return a.category.localeCompare(b.category);
}

function compareCategoryZA(a, b) {
  return b.category.localeCompare(a.category);
}

function resetSorting() {
  filteredDonuts = Array.from(donutProducts);
  printProducts();
  resetSortRadios();
}

// ============================================
// Rendering av produkter
// ============================================
function createProductCardHTML(product) {
  const amount = getCartAmount(product.id);
  const displayPrice = getBasePrice(product); // Show weekend surge price
  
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

function printProducts() {
  const html = filteredDonuts.map(createProductCardHTML).join('');
  products.innerHTML = html;
  attachProductEventListeners();
}

function handleAddToCart(e) {
  const productId = Number(e.currentTarget.dataset.id);
  updateCartItem(productId, 1);
  
  // Show popup feedback
  showAddedToCartPopup(e.currentTarget);
}

function showAddedToCartPopup(button) {
  // Create popup element
  const popup = document.createElement('div');
  popup.className = 'addedToCartPopup';
  popup.textContent = 'Tillagd i kundvagn!';
  
  // Position it relative to the button
  const buttonRect = button.getBoundingClientRect();
  const productCard = button.closest('.productCard');
  productCard.appendChild(popup);
  
  // Position the popup
  const buttonOffset = button.offsetTop;
  popup.style.top = buttonOffset + 'px';
  popup.style.left = '50%';
  popup.style.transform = 'translateX(-50%) translateY(-10px)';
  
  // Trigger animation
  setTimeout(() => {
    popup.classList.add('show');
  }, 10);
  
  // Remove popup after animation
  setTimeout(() => {
    popup.classList.remove('show');
    setTimeout(() => {
      popup.remove();
    }, 300);
  }, 1500);
}

function handleIncrease(e) {
  const productId = Number(e.currentTarget.dataset.id);
  updateCartItem(productId, 1);
}

function handleDecrease(e) {
  const productId = Number(e.currentTarget.dataset.id);
  updateCartItem(productId, -1);
}

function attachAddToCartListener(btn) {
  btn.addEventListener('click', handleAddToCart);
}

function attachIncreaseListener(btn) {
  btn.addEventListener('click', handleIncrease);
}

function attachDecreaseListener(btn) {
  btn.addEventListener('click', handleDecrease);
}

function attachProductEventListeners() {
  const addToCartBtns = products.querySelectorAll('.addToCartBtn');
  addToCartBtns.forEach(attachAddToCartListener);

  const increaseBtns = products.querySelectorAll('.increase');
  increaseBtns.forEach(attachIncreaseListener);

  const decreaseBtns = products.querySelectorAll('.decrease');
  decreaseBtns.forEach(attachDecreaseListener);
}





// =======================================
// Checkout Validation
// =======================================

// Förnamnsvalidering
const firstNameRegEx = /^(?=(?:\p{L}.*){2,})\p{L}+(?:[-']\p{L}+)*$/u;
const firstName = document.querySelector('#firstname');

function validateFirstNameField() {
  const inputFieldValue = firstName.value;
  const isValidFirstName = firstNameRegEx.exec(inputFieldValue);
  
  if(isValidFirstName) {
    firstName.nextElementSibling.classList.add('hidden');
  } else {
    firstName.nextElementSibling.classList.remove('hidden');
  }
  
  return isValidFirstName;
}

// Efternamnsvalidering 
const lastNameRegEx = /^(?=.{2,}$)[A-Za-zÅÄÖåäö]+(?:[ '-][A-Za-zÅÄÖåäö]+)*$/;
const lastName = document.querySelector('#lastname');

function validateLastNameField() {
  const inputFieldValue = lastName.value;
  const isValidLastName = lastNameRegEx.exec(inputFieldValue);

  if(isValidLastName) {
    lastName.nextElementSibling.classList.add('hidden');
  } else {
    lastName.nextElementSibling.classList.remove('hidden');
  }

  return isValidLastName;
} 

// Address-validering
const streetAddressRegEx = /^[A-Za-zÅÄÖåäö\s.-]+ \d+[A-Za-z]?(?:\s?(lgh|LGH)\s?\d+)?$/;
const streetAddress = document.querySelector('#address');

function validateStreetAddressField() {
  const inputFieldValue = streetAddress.value;
  const isValidStreetAddress = streetAddressRegEx.exec(inputFieldValue);

  if(isValidStreetAddress) {
    streetAddress.nextElementSibling.classList.add('hidden');
  } else {
    streetAddress.nextElementSibling.classList.remove('hidden');
  }

  return isValidStreetAddress;
} 

// Postnummer validering
const postalCodeRegEx = /^\d{3}\s?\d{2}$/;
const postalCode = document.querySelector('#postalnumber');

function validatePostalCodeField() {
  const inputFieldValue = postalCode.value;
  const isValidPostalCode = postalCodeRegEx.exec(inputFieldValue);

  if(isValidPostalCode) {
    postalCode.nextElementSibling.classList.add('hidden');
  } else {
    postalCode.nextElementSibling.classList.remove('hidden');
  }

  return isValidPostalCode;
} 

// Postort validering 
const cityRegEx = /^(?=.{2,}$)[A-Za-zÅÄÖåäö]+(?:[ '-][A-Za-zÅÄÖåäö]+)*$/;
const city = document.querySelector('#city');

function validateCityField() {
  const inputFieldValue = city.value;
  const isValidCity = cityRegEx.exec(inputFieldValue);

  if(isValidCity) {
    city.nextElementSibling.classList.add('hidden');
  } else {
    city.nextElementSibling.classList.remove('hidden');
  }

  return isValidCity;
} 

// Portkod validering
const doorCodeRegEx = /^\d{0,10}$/;
const doorCode = document.querySelector('#doorcode');

function validateDoorCodeField() {
  const inputFieldValue = doorCode.value;
  const isValidDoorCode = doorCodeRegEx.exec(inputFieldValue);

  if(isValidDoorCode) {
    doorCode.nextElementSibling.classList.add('hidden');
  } else {
    doorCode.nextElementSibling.classList.remove('hidden');
  }

  return isValidDoorCode;
}

// Email-validering
const emailRegEx = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const emailField = document.querySelector('#email');

function validateEmailField() {
  const inputFieldValue = emailField.value;
  const isValidEmail = emailRegEx.exec(inputFieldValue);
  
  if(isValidEmail) {
    emailField.nextElementSibling.classList.add('hidden');
  } else {
    emailField.nextElementSibling.classList.remove('hidden');
  }
  
  return isValidEmail;
}

// Telefonnummer Validering
const phoneNumberRegEx = /^(\+46\s?|0)[1-9]\d{1,2}[-\s]?\d{2,3}[-\s]?\d{2,3}$/;
const phoneNumber = document.querySelector('#phonenumber');

function validatePhoneNumberField() {
  const inputFieldValue = phoneNumber.value;
  const isValidPhoneNumber = phoneNumberRegEx.exec(inputFieldValue);
  
  if(isValidPhoneNumber) {
    phoneNumber.nextElementSibling.classList.add('hidden');
  } else {
    phoneNumber.nextElementSibling.classList.remove('hidden');
  }
  
  return isValidPhoneNumber;
}

// Rabattkod-validering
const discountCodeRegEx = /^(MUNK10)?$/; //Rabattkod:  MUNK10 (eller lämna fältet tomt)
const discountCode = document.querySelector('#discount');

function validateDiscountField() {
  const inputFieldValue = discountCode.value;
  const isValidDiscountCode = discountCodeRegEx.exec(inputFieldValue);
  
  if(isValidDiscountCode) {
    discountCode.nextElementSibling.classList.add('hidden');
  } else {
    discountCode.nextElementSibling.classList.remove('hidden');
  }
  
  return isValidDiscountCode;
}

//Personnummer-validering
const socialNumberRegEx = /^(?:\d{2})?\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[-+]?\d{4}$/;
const socialNumber = document.querySelector('#socialnumber');

function validateSocialNumberField() {
  const inputFieldValue = socialNumber.value;
  const isValidSocialNumber = socialNumberRegEx.exec(inputFieldValue);

  if(isValidSocialNumber) {
    socialNumber.nextElementSibling.classList.add('hidden');

  } else {
    socialNumber.nextElementSibling.classList.remove('hidden');
  }

  return isValidSocialNumber;
}


// Godkänna hantering av personuppgifter - validering
const privacyConsent = document.querySelector('#privacyconsent');

function validatePrivacy() {
  const isValidPrivacy = privacyConsent.checked;

  if (isValidPrivacy) {
    privacyConsent.nextElementSibling
      .classList.add('hidden');
  } else {
    privacyConsent.nextElementSibling
      .classList.remove('hidden');
  }

  return isValidPrivacy;
}

// =======================================
// Check Invoice Eligibility
// =======================================
function checkInvoiceEligibility() {
  const subtotal = getCartTotal();
  const invoiceRadioBtn = document.querySelector('input[type="radio"].invoice');
  const invoiceLabel = document.querySelector('label[for="invoice"]');
  
  // You'll need to add this element in your HTML near the invoice option
  const messageElement = document.querySelector('.invoice-disabled-message');
  
  if (subtotal >= 800) {
    invoiceRadioBtn.disabled = true;
    
    if (invoiceRadioBtn.checked) {
      cardRadioBtn.checked = true;
      document.querySelector('#invoicePayment').classList.add('hidden');
      document.querySelector('#cardPayment').classList.remove('hidden');
    }
    
    if (invoiceLabel) {
      invoiceLabel.style.opacity = '0.5';
      invoiceLabel.style.cursor = 'not-allowed';
    }
    
    if (messageElement) {
      messageElement.textContent = 'Faktura är inte tillgänglig för ordrar över 800 SEK (exkl. frakt)';
      messageElement.classList.add('show');
    }
  } else {
    invoiceRadioBtn.disabled = false;
    
    if (invoiceLabel) {
      invoiceLabel.style.opacity = '1';
      invoiceLabel.style.cursor = 'pointer';
    }
    
    if (messageElement) {
      messageElement.classList.remove('show');
    }
  }
}


// =======================================
// Submit Button Control
// =======================================

const orderBtn = document.querySelector('#orderBtn');
orderBtn.setAttribute('disabled', 'true');

function checkAllFieldsValid() {
  const isValidFirstName = validateFirstNameField();
  const isValidLastName = validateLastNameField();
  const isValidStreetAddress = validateStreetAddressField();
  const isValidPostalCode = validatePostalCodeField();
  const isValidCity = validateCityField();
  const isValidDoorCode = validateDoorCodeField();
  const isValidEmail = validateEmailField();
  const isValidPhoneNumber = validatePhoneNumberField();
  const isValidDiscountCode = validateDiscountField ();
  const isValidPrivacyConsent = validatePrivacy ();
  const isValidSocialNumber = validateSocialNumberField ();

  // Enable button only if ALL fields are valid
  if (isValidFirstName && isValidLastName && isValidStreetAddress && 
      isValidPostalCode && isValidCity && isValidDoorCode && 
      isValidEmail && isValidPhoneNumber && isValidDiscountCode && isValidPrivacyConsent && isValidSocialNumber) {
    orderBtn.removeAttribute('disabled');
  } else {
    orderBtn.setAttribute('disabled', 'true');
  }
}

// Add event listeners to all fields
firstName.addEventListener('change', checkAllFieldsValid);
lastName.addEventListener('change', checkAllFieldsValid);
streetAddress.addEventListener('change', checkAllFieldsValid);
postalCode.addEventListener('change', checkAllFieldsValid);
city.addEventListener('change', checkAllFieldsValid);
doorCode.addEventListener('change', checkAllFieldsValid);
emailField.addEventListener('change', checkAllFieldsValid);
phoneNumber.addEventListener('change', checkAllFieldsValid);
discountCode.addEventListener('change', checkAllFieldsValid);
privacyConsent.addEventListener('change', checkAllFieldsValid);
socialNumber.addEventListener('change', checkAllFieldsValid);

// =====================================
// Växla mellan kort och faktura =======
// =====================================

const cardRadioBtn = document.querySelector('input[type="radio"].card');
const invoiceRadioBtn = document.querySelector('input[type="radio"].invoice');
cardRadioBtn.addEventListener('change', toggleInvoiceOrCardPayment);
invoiceRadioBtn.addEventListener('change', toggleInvoiceOrCardPayment);

function toggleInvoiceOrCardPayment(e) {
  const selectedPaymentMethod = e.target.value;
  if(selectedPaymentMethod == 'invoice') {
    document.querySelector('#invoicePayment').classList.remove('hidden');
    document.querySelector('#cardPayment').classList.add('hidden');
  } else {
    document.querySelector('#invoicePayment').classList.add('hidden');
    document.querySelector('#cardPayment').classList.remove('hidden');
  }

}


// ============================================
// Eventlisteners
// ============================================
function handleFilterAll() {
  filterByCategory('all');
}

function handleFilterTraditional() {
  filterByCategory('Traditionell');
}

function handleFilterGlazed() {
  filterByCategory('Glaserad');
}

function handleFilterFilled() {
  filterByCategory('Fylld');
}

function handleSortNameAZ() {
  sortProducts(compareNameAZ);
}

function handleSortNameZA() {
  sortProducts(compareNameZA);
}

function handleSortPriceLowHigh() {
  sortProducts(comparePriceLowHigh);
}

function handleSortPriceHighLow() {
  sortProducts(comparePriceHighLow);
}

function handleSortRatingHighLow() {
  sortProducts(compareRatingHighLow);
}

function handleSortRatingLowHigh() {
  sortProducts(compareRatingLowHigh);
}

function handleSortCategoryAZ() {
  sortProducts(compareCategoryAZ);
}

function handleSortCategoryZA() {
  sortProducts(compareCategoryZA);
}

function setupEventListeners() {
  // Filter buttons
  document.querySelector('#filterAllBtn').addEventListener('click', handleFilterAll);
  document.querySelector('#filterTraditionalBtn').addEventListener('click', handleFilterTraditional);
  document.querySelector('#filterGlazedBtn').addEventListener('click', handleFilterGlazed);
  document.querySelector('#filterFilledBtn').addEventListener('click', handleFilterFilled);

  // Sort buttons
  document.querySelector('#sortNameAZBtn').addEventListener('click', handleSortNameAZ);
  document.querySelector('#sortNameZABtn').addEventListener('click', handleSortNameZA);
  document.querySelector('#sortPriceLowToHighBtn').addEventListener('click', handleSortPriceLowHigh);
  document.querySelector('#sortPriceHighToLowBtn').addEventListener('click', handleSortPriceHighLow);
  document.querySelector('#sortRatingHighToLowBtn').addEventListener('click', handleSortRatingHighLow);
  document.querySelector('#sortRatingLowToHighBtn').addEventListener('click', handleSortRatingLowHigh);
  document.querySelector('#sortCategoryAZBtn').addEventListener('click', handleSortCategoryAZ);
  document.querySelector('#sortCategoryZABtn').addEventListener('click', handleSortCategoryZA);
  document.querySelector('#resetSortBtn').addEventListener('click', resetSorting);
}

// ============================================
// Clear Order and Form
// ============================================
const clearOrderBtn = document.querySelector('#clearOrderAndForm');
clearOrderBtn.addEventListener('click', clearOrderAndForm);

function clearOrderAndForm() {
  // Clear the cart
  cart.length = 0;
  
  // Update displays
  printCart();
  displayCheckoutSummary();
  
  // Update all product inputs
  donutProducts.forEach(product => {
    updateProductInput(product.id);
  });
  
  // Clear all form fields
  firstName.value = '';
  lastName.value = '';
  streetAddress.value = '';
  postalCode.value = '';
  city.value = '';
  doorCode.value = '';
  emailField.value = '';
  phoneNumber.value = '';
  discountCode.value = '';
  socialNumber.value = '';
  privacyConsent.checked = false;
  
  // Hide all error messages
  document.querySelectorAll('.error').forEach(error => {
    error.classList.add('hidden');
  });
  
  // Disable the order button
  orderBtn.setAttribute('disabled', 'true');
  
  // Reset payment method radio buttons if needed
  if (cardRadioBtn) cardRadioBtn.checked = true;
  if (invoiceRadioBtn) invoiceRadioBtn.checked = false;
  
  // Show card payment, hide invoice payment
  document.querySelector('#cardPayment')?.classList.remove('hidden');
  document.querySelector('#invoicePayment')?.classList.add('hidden');
}

// ============================================
// Inaktivitet i 15 min - varukorg rensas
// ============================================
let inactivityTimer;
const INACTIVITY_TIMEOUT = 5 * 60 * 1000; 

function resetInactivityTimer() {
  
  clearTimeout(inactivityTimer);
  
  // startar bara om det finns saker i varukorg
  if (cart.length > 0) {
    inactivityTimer = setTimeout(() => {
      clearCartDueToInactivity();
    }, INACTIVITY_TIMEOUT);
  }
}

function clearCartDueToInactivity() {
  // Rensa varukorg
  cart.length = 0;
  
  // Uppdatera varukorg
  printCart();
  displayCheckoutSummary();
  
  // Update all product inputs
  donutProducts.forEach(product => {
    updateProductInput(product.id);
  });
  
  // Show timeout message in cart
  cartSection.innerHTML = '<p class="emptyCart timeout-message">Du väntade för länge med att göra en beställning, varukorgen tömdes.</p>';
  
  // Also show in checkout summary if it exists
  const checkoutSummary = document.querySelector('#checkoutSummary');
  if (checkoutSummary) {
    checkoutSummary.innerHTML = '<p class="timeout-message">Du väntade för länge, varukorgen tömdes.</p>';
  }
  
  // Clear the timer
  clearTimeout(inactivityTimer);
}

function stopInactivityTimer() {
  clearTimeout(inactivityTimer);
}

// ============================================
// Order Modal
// ============================================
const orderModal = document.querySelector('#orderModal');
const closeModalBtn = document.querySelector('#closeModalBtn');
const orderModalContent = document.querySelector('#orderModalContent');

orderBtn.addEventListener('click', function(e) {
  e.preventDefault();
  
  // Get order details
  const subtotal = getCartTotal();
  const totalItems = getTotalItemCount();
  const shipping = calculateShipping(subtotal, totalItems);
  const total = subtotal + shipping;
  
  // Build order summary HTML
  const orderSummaryHTML = `
    <div class="orderSummary">
      <h3>Ordersammanfattning</h3>
      ${cart.map(item => {
        const effectivePrice = getDiscountedPrice(item);
        const itemSum = effectivePrice * item.amount;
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
        <p><strong>📦 Beräknad leveranstid: 1-2 dagar</strong></p>
      </div>
    </div>
  `;
  
  // Insert the order summary into the modal
  orderModalContent.innerHTML = orderSummaryHTML;
  
  // Show the modal
  orderModal.classList.remove('hidden');
});

closeModalBtn.addEventListener('click', function() {
  orderModal.classList.add('hidden');
});

// Close modal when clicking outside the modal content
orderModal.addEventListener('click', function(e) {
  if (e.target === orderModal) {
    orderModal.classList.add('hidden');
  }
});

// ============================================
// Initialize
// ============================================
setupEventListeners();
printProducts();

// Set default payment method to card
if (cardRadioBtn) {
  cardRadioBtn.checked = true;
  document.querySelector('#cardPayment')?.classList.remove('hidden');
  document.querySelector('#invoicePayment')?.classList.add('hidden');
}

// Reset timer on any user interaction with the form
document.addEventListener('click', resetInactivityTimer);
document.addEventListener('keypress', resetInactivityTimer);
document.addEventListener('mousemove', resetInactivityTimer);
document.addEventListener('scroll', resetInactivityTimer);

// Stop timer when order is submitted
orderBtn.addEventListener('click', stopInactivityTimer);