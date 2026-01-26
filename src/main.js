import './style.scss';
import donutProducts from './products.mjs';
/* Skapa produkternas behållare. 

- Bild på produkt
- Namn på produkt
- Pris
- Rating 1-5
- Knapp "Lägg i kundvagn"

* Göra en array 
* Göra obect för varje produkt med egenskaper (bild, namn, pris, rating)

*

*/


const cart = [];

let filteredDonuts = Array.from(donutProducts);
const products = document.querySelector('#productList');

// Filtrering av produkter baserat på kategori //

const filterTraditionalBtn = document.querySelector('#filterTraditionalBtn');
const filterGlazedBtn = document.querySelector('#filterGlazedBtn');
const filterFilledBtn = document.querySelector('#filterFilledBtn'); 
const filterAllBtn = document.querySelector('#filterAllBtn');

filterTraditionalBtn.addEventListener('click', filterByTraditional);
filterGlazedBtn.addEventListener('click', filterByGlazed);
filterFilledBtn.addEventListener('click', filterByFilled);
filterAllBtn.addEventListener('click', filterAll);

// Sortering av produkter baserat på pris, betyg, kategori och namn //

const sortNameAZBtn = document.querySelector('#sortNameAZBtn');
const sortNameZABtn = document.querySelector('#sortNameZABtn');
const sortPriceLowToHighBtn = document.querySelector('#sortPriceLowToHighBtn');
const sortPriceHighToLowBtn = document.querySelector('#sortPriceHighToLowBtn');
const sortRatingHighToLowBtn = document.querySelector('#sortRatingHighToLowBtn');
const sortRatingLowToHighBtn = document.querySelector('#sortRatingLowToHighBtn');
const sortCategoryAZBtn = document.querySelector('#sortCategoryAZBtn');
const sortCategoryZABtn = document.querySelector('#sortCategoryZABtn');

sortNameAZBtn.addEventListener('click', sortByNameAZ);
sortNameZABtn.addEventListener('click', sortByNameZA);
sortPriceLowToHighBtn.addEventListener('click', sortByPriceLowToHigh);
sortPriceHighToLowBtn.addEventListener('click', sortByPriceHighToLow);
sortRatingHighToLowBtn.addEventListener('click', sortByRatingHighToLow);
sortRatingLowToHighBtn.addEventListener('click', sortByRatingLowToHigh);
sortCategoryAZBtn.addEventListener('click', sortByCategoryAZ);
sortCategoryZABtn.addEventListener('click', sortByCategoryZA);



// Sorterings funktioner //

/* Sortera namn */

function sortByNameAZ() {
  filteredDonuts.sort((a, b) => a.name.localeCompare(b.name));
  printProducts();
}

function sortByNameZA() {
  filteredDonuts.sort((a, b) => b.name.localeCompare(a.name));
  printProducts();
}

/* Sortera pris */

function sortByPriceLowToHigh() {
  filteredDonuts.sort((a, b) => a.price - b.price);
  printProducts();
}

function sortByPriceHighToLow() {
  filteredDonuts.sort((a, b) => b.price - a.price);
  printProducts();
}

/* Sortera betyg */

function sortByRatingHighToLow() {
  filteredDonuts.sort((a, b) => b.rating - a.rating);
  printProducts();
}

function sortByRatingLowToHigh() {
  filteredDonuts.sort((a, b) => a.rating - b.rating);
  printProducts();
}

/* Sortera kategori */

function sortByCategoryAZ() {
  filteredDonuts.sort((a, b) => a.category.localeCompare(b.category));
  printProducts();
}

function sortByCategoryZA() {
  filteredDonuts.sort((a, b) => b.category.localeCompare(a.category));
  printProducts();
}

// Återställ sortering //

const resetSortBtn = document.querySelector('#resetSortBtn');
resetSortBtn.addEventListener('click', resetSorting);

function resetSorting() {
  filteredDonuts = Array.from(donutProducts);
  printProducts();
  const sortRadios = document.querySelectorAll('#sortSection input[name="sort"]');
  sortRadios.forEach((radio) => {
    radio.checked = false;
  });
}


// Filter funktioner //

function filterAll() {
  filteredDonuts = Array.from(donutProducts);
  printProducts();
  const sortRadios = document.querySelectorAll('#sortSection input[name="sort"]');
  sortRadios.forEach((radio) => {
    radio.checked = false;
  });
}

function filterByGlazed() {
  filteredDonuts = donutProducts.filter((product) => product.category === 'Glaserad');
  printProducts();
  const sortRadios = document.querySelectorAll('#sortSection input[name="sort"]');
  sortRadios.forEach((radio) => {
    radio.checked = false;
  });
}
function filterByFilled() {
  filteredDonuts = donutProducts.filter((product) => product.category === 'Fylld');
  printProducts();
  const sortRadios = document.querySelectorAll('#sortSection input[name="sort"]');
  sortRadios.forEach((radio) => {
    radio.checked = false;
  });
}

function filterByTraditional() {
  filteredDonuts = donutProducts.filter((product) => product.category === 'Traditionell');
  printProducts();
  
  const sortRadios = document.querySelectorAll('#sortSection input[name="sort"]');
  sortRadios.forEach((radio) => {
    radio.checked = false;
  });
  
}



function printProducts() {
  
  products.innerHTML = '';

  let html = '';

  for (let i = 0; i < filteredDonuts.length; i++) {
    const currentProduct = filteredDonuts[i];

    html += `
      <div class="productCard">
        <img src="${currentProduct.image}" alt="${currentProduct.alt}" />
        <h2>${currentProduct.name}</h2>
        <p><span class="categoryText">${currentProduct.category}</span></p>
        <p><span class="priceText">${currentProduct.price} SEK</span></p>
        <p>Betyg: <span class="ratingStars">${'★'.repeat(currentProduct.rating)}</span></p>
        <button class="addToCartBtn" data-id="${currentProduct.id}">Lägg i kundvagn</button>
        
        <p><button class="decrease" data-id="${currentProduct.id}">-</button>
        <input type="number" id="amount-${currentProduct.id}" disabled>
        <button class="increase" data-id="${currentProduct.id}">+</button></p>
      </div>
    `;
  
                        
  }

  products.innerHTML = html;

  const addToCartBtns = document.querySelectorAll('button.addToCartBtn');
  addToCartBtns.forEach((btn) => {
    btn.addEventListener('click', addProductToCart);
    });
    
    const increaseBtns = document.querySelectorAll('button.increase');
    increaseBtns.forEach((btn) => {
      btn.addEventListener('click', increaseProductCount);
    });
    
    const decreaseBtns = document.querySelectorAll('button.decrease');
    decreaseBtns.forEach((btn) => {
      btn.addEventListener('click', decreaseProductCount);
    });
}

function increaseProductCount(e) {
  const clickedBtnId = e.currentTarget.dataset.id;
  const input = document.querySelector(`#amount-${clickedBtnId}`);
  console.log(input);
  input.value = Number(input.value) + 1;
}
function decreaseProductCount(e) {
  const clickedBtnId = e.currentTarget.dataset.id;
  const input = document.querySelector(`#amount-${clickedBtnId}`);

  const currentValue = Number(input.value);
  if (currentValue > 0) {
    input.value = currentValue - 1;
  }
}
function addProductToCart(e) {
  const clickedBtnId = Number(e.currentTarget.dataset.id);
  const product = donutProducts.find(product => product.id == clickedBtnId);

  if (product == undefined) {
    // vi hittade ingen produkt, avbryt
    return;
  }


  // Kolla om produkten redan finns i varukorgen
  const index = cart.findIndex(product => product.id == clickedBtnId);
  if (index == -1) {
    product.amount = 1;
    cart.push(product);
  } else { // öka antalet istället, för produkten finns redan i varukorgen
    product.amount += 1;
  }
  
 
  
  printCart();
}

const cartSection = document.querySelector('#cart');
function printCart() {
  cartSection.innerHTML = '';

  for (let i = 0; i < cart.length; i++) {
    cartSection.innerHTML += `
    <p>${cart[i].name} x${cart[i].amount}</p>
    `;

  }


}


printProducts();

// Sortering av produkter //


/* Sortering av produkter baserat på pris, betyg och namn //
- om man trycker på lägst till högst pris, ska produkterna sorteras i stigande ordning
- om du trycker a-z, ska produkterna sorteras i alfabetisk ordning
- om du trycker på högst till lägst betyg, ska produkterna sorteras i fallande ordning
- du ska kunna kombinera sortering och filtrering
- för att rensa sortering, skapa en knapp som återställer filteredDonuts till original arrayen donutProducts och anropa printProducts()


*/

