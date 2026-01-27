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
  const itemSum = item.price * item.amount;

  return `
    
    <div class="cartItem">
      <div class="cartImageWrapper">
        <img src="${item.image}" alt="${item.alt}" class="cartItemImage" />
      </div>
      <div class="cartItemWrapper">
        <div class="cartItemDetails">
          <h3>${item.name} </h3>
          <h4 class="cartItemPrice">${item.price} SEK</h4>
          <p class="cartItemCategory"><strong>Typ: </strong>${item.category}</p>

          <p class="cartItemQuantity"><span class="subHeadingCart">Antal:</span> ${item.amount}</p>
          <p class="cartItemSum"> <strong>Summa: </strong>${itemSum} SEK</p>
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
    return sum + item.price * item.amount;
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
    cartSection.innerHTML = '<p class="emptyCart">Varukorgen är tom</p>';
    return;
  }

  // Rendera produkter
  cartSection.innerHTML = cart.map(createCartItemHTML).join('');

  

  // TOTALSUMMA
  const total = getCartTotal();

  cartSection.innerHTML += `
    <div class="cartTotal">
      <h3>Totalt: ${total} SEK</h3>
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
  return `
    <div class="productCard">
      <img src="${product.image}" alt="${product.alt}" />
      <h2>${product.name}</h2>
      <p><span class="categoryText">${product.category}</span></p>
      <p><span class="priceText">${product.price} SEK</span></p>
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
// INITIALIZE
// ============================================
setupEventListeners();
printProducts();