import './style.scss';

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

const classicSugar = {
  name: 'Classic Sugar Donut',
  price: 39,
  rating: 4,
  category: 'Traditionell',
  image: './images/sugar.png',
};
const vanillaGlazed = {
  name: 'Vanilla Glazed Donut',
  price: 45,
  rating: 5,
  category: 'Glaserad',
  image: './images/vanilla.png',
};
const joyDonut = {
  name: 'Joy Donut',
  price: 59,
  rating: 4,
  category: 'Glaserad',
  image: './images/joy_donut.jpg',
};
const cinnamonSugar = {
  name: 'Cinnamon Sugar Donut',
  price: 42,
  rating: 4,
  category: 'Traditionell',
  image: './images/cinnamon.png',
};
const raspberryFilled = {
  name: 'Raspberry Filled Donut',
  price: 55,
  rating: 4,
  category: 'Fylld',
  image: './images/raspberry.jpg',
};
const lemonGlazed = {
  name: 'Lemon Glazed Donut',
  price: 49,
  rating: 3,
  category: 'Glaserad',
  image: './images/lemon.jpg',
};
const saltedCaramel = {
  name: 'Salted Caramel Donut',
  price: 59,
  rating: 5,
  category: 'Glaserad',
  image: './images/salted_caramel.jpg',
};
const happyDonut = {
  name: 'Happy Donut',
  price: 55,
  rating: 4,
  category: 'Glaserad',
  image: './images/happy.jpg',
};
const chocSprinkle = {
  name: 'Chocolate Sprinkle Donut',
  price: 49,
  rating: 4,
  category: 'Glaserad',
  image: './images/choc_sprinkle.png',
};
const plainRing = {
  name: 'Plain Ring Donut',
  price: 35,
  rating: 3,
  category: 'Traditionell',
  image: './images/plain.png',
};

const donutProducts = [
  classicSugar,
  vanillaGlazed,
  joyDonut,
  cinnamonSugar,
  raspberryFilled,
  lemonGlazed,
  saltedCaramel,
  happyDonut,
  chocSprinkle,
  plainRing
];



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
  console.log(filteredDonuts);
}



function printProducts() {
  
  products.innerHTML = '';
  for (let i = 0; i < filteredDonuts.length; i++) {
    const currentProduct = filteredDonuts[i];

    const html = `
      <div class="productCard">
        <img src="${currentProduct.image}" alt="${currentProduct.name}" />
        <h2>${currentProduct.name}</h2>
        <p><span class="categoryText">${currentProduct.category}</span></p>
        <p><span class="priceText">${currentProduct.price} SEK</span></p>
        <p>Betyg: <span class="ratingStars">${'★'.repeat(currentProduct.rating)}</span></p>
        <button class="addToCartBtn"><img src="./images/cart.png" alt="Lägg i kundvagn"> Lägg i kundvagn</button>
      </div>
    `;
    
    products.innerHTML += html;
                         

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

