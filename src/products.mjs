// Alla produkter //

const classicSugar = {
        
  name: 'Classic Sugar Donut',
  price: 39,
  rating: 4,
  category: 'Traditionell',
  image: './images/sugar.png',
  alt: 'Klassisk donut tagen ovanifrån med socker på',
  id: 1,
};
const vanillaGlazed = {
  name: 'Vanilla Glazed Donut',
  price: 45,
  rating: 5,
  category: 'Glaserad',
  image: './images/vanilla.png',
  alt: 'Donut med vit glasyr och färgglatt strössel',
  id: 2,
};
const joyDonut = {
  name: 'Joy Donut',
  price: 59,
  rating: 4,
  category: 'Glaserad',
  image: './images/joy_donut.jpg',
  alt: 'Donut täckt i gul glasyr och brun glasyr tecknat som en smiley',
  id: 3,
};
const cinnamonSugar = {
  name: 'Cinnamon Sugar Donut',
  price: 42,
  rating: 4,
  category: 'Traditionell',
  image: './images/cinnamon.png',
  alt: 'Traditionell donut med socker och kanel',
  id: 4,
};
const raspberryFilled = {
  name: 'Raspberry Filled Donut',
  price: 55,
  rating: 4,
  category: 'Fylld',
  image: './images/raspberry.jpg',
  alt: 'Donut täckt med vit glasyr, rött och lila strössel följt av rosa drizzle på toppen',
  id: 5,
};
const lemonGlazed = {
  name: 'Lemon Glazed Donut',
  price: 49,
  rating: 3,
  category: 'Glaserad',
  image: './images/lemon.jpg',
  alt: 'Donut täckt med vit glasyr och gul strössel på toppen',
  id: 6,
};
const saltedCaramel = {
  name: 'Salted Caramel Donut',
  price: 59,
  rating: 5,
  category: 'Glaserad',
  image: './images/salted_caramel.jpg',
  alt: 'Donut täckt med vit glasyr och nötkross',
  id: 7,
};
const happyDonut = {
  name: 'Happy Donut',
  price: 55,
  rating: 4,
  category: 'Glaserad',
  image: './images/happy.jpg',
  alt: 'Donut täckt med choklad och färgglada chokladknappar',
  id: 8,
};
const chocSprinkle = {
  name: 'Chocolate Sprinkle Donut',
  price: 49,
  rating: 4,
  category: 'Glaserad',
  image: './images/choc_sprinkle.png',
  alt: 'Donut täckt i choklad och chokladströssel',
  id: 9,
};
const plainRing = {
  name: 'Plain Ring Donut',
  price: 35,
  rating: 3,
  category: 'Traditionell',
  image: './images/plain.png',
  alt: 'Traditionell donut utan någon topping',
  id: 10,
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

export default donutProducts;