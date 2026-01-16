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
  category: 'Tradionell',
  image: 'public/images/sugar.png',
};
const vanillaGlazed = {
  name: 'Vanilla Glazed Donut',
  price: 45,
  rating: 5,
  category: 'Glaserad',
  image: 'public/images/vanilla.png',
};
const joyDonut = {
  name: 'Joy Donut',
  price: 59,
  rating: 4,
  category: 'Glasserad',
  image: 'public/images/joy_donut.jpg',
};
const cinnamonSugar = {
  name: 'Cinnamon Sugar Donut',
  price: 42,
  rating: 4,
  category: 'Tradionell',
  image: 'public/images/cinnamon.png',
};
const raspberryFilled = {
  name: 'Raspberry Filled Donut',
  price: 55,
  rating: 4,
  category: 'Fylld',
  image: 'public/images/raspberry.jpg',
};
const lemonGlazed = {
  name: 'Lemon Glazed Donut',
  price: 49,
  rating: 3,
  category: 'Glaserad',
  image: 'public/images/lemon.jpg',
};
const saltedCaramel = {
  name: 'Salted Caramel Donut',
  price: 59,
  rating: 5,
  category: 'Glaserad',
  image: 'public/images/salted_caramel.jpg',
};
const happyDonut = {
  name: 'Happy Donut',
  price: 55,
  rating: 4,
  category: 'Glaserad',
  image: 'public/images/happy.jpg',
};
const chocSprinkle = {
  name: 'Chocolate Sprinkle Donut',
  price: 49,
  rating: 4,
  category: 'Glaserad',
  image: 'public/images/choc_sprinkle.png',
};
const plainRing = {
  name: 'Plain Ring Donut',
  price: 35,
  rating: 3,
  category: 'Tradionell',
  image: 'public/images/plain.png',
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

/* 

❗ Får inte till min filtrering av produkter baserat på kategori. 
Jenni, kan du se vad jag gör för fel?


*/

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

function filterAll() {
  filteredDonuts = Array.from(donutProducts);
  printProducts();
  
}

function filterByGlazed() {
  const filteredDonuts = donutProducts.filter((product) => product.category === 'Glaserad');
  printProducts();
  
}
function filterByFilled() {
  const filteredDonuts = donutProducts.filter((product) => product.category === 'Fylld');
  printProducts();
  
}

function filterByTraditional() {
  const filteredDonuts = donutProducts.filter((product) => product.category === 'Tradionell');
  printProducts();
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
        <p>Pris: ${currentProduct.price} kr</p>
        <p>Betyg: ${'⭐'.repeat(currentProduct.rating)}</p>
        <button id="addToCartBtn">Lägg i kundvagn</button>
      </div>
    `;
    
    products.innerHTML += html;


  }

}



printProducts();



