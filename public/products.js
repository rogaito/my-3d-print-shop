// =====================================================
// מוצרים אמיתיים בלבד — מבוססי תמונות שסופקו בפועל.
// =====================================================
const PRODUCTS = [
  {
    id: "home-tray-set",
    gallery: ["images/gallery/home-tray-set-1.webp", "images/gallery/home-tray-set-2.webp", "images/gallery/home-tray-set-3.webp"],
    name: "סט מגש בעיצוב לבית",
    category: "דקורציה",
    description: "סט דקורטיבי לבית הכולל מגש ופריטי עיצוב במראה מודרני.",
    priceValue: 110,
    colors: ["שחור", "לבן", "ורוד כהה", "שמנת", "זית"],
    image: "images/home-tray-set-black.jpg?v=tray-photos-20261121",
    images: {"שחור":"images/home-tray-set-black.jpg?v=tray-photos-20261121","לבן":"images/home-tray-set-white.jpg?v=tray-photos-20261121","ורוד כהה":"images/home-tray-set-pink-dark.jpg?v=tray-photos-20261121","שמנת":"images/home-tray-set-cream.jpg?v=cream-photo-20261121","זית":"images/home-tray-set-olive.jpg?v=tray-photos-20261121"}
  },
  {
    id: "ribbed-planter",
    gallery: ["images/gallery/ribbed-planter-1.webp", "images/gallery/ribbed-planter-2.webp", "images/gallery/ribbed-planter-3.webp"],
    name: "עציץ מעוצב",
    category: "דקורציה",
    description: "עציץ מודפס בתלת־ממד עם טקסטורה אנכית בעיצוב נקי לבית.",
    priceValue: 50,
    colors: ["שחור", "לבן", "ורוד כהה", "שמנת", "זית"],
    image: "images/ribbed-planter-black.jpg?v=planter-photos-20261121",
    images: {"שחור":"images/ribbed-planter-black.jpg?v=planter-photos-20261121","לבן":"images/ribbed-planter-white.jpg?v=planter-photos-20261121","ורוד כהה":"images/ribbed-planter-pink-dark.jpg?v=planter-photos-20261121","שמנת":"images/ribbed-planter-cream.jpg?v=cream-planter-photo-20261121","זית":"images/ribbed-planter-olive.jpg?v=planter-photos-20261121"}
  },
  {
    id: "spiral-cone",
    gallery: ["images/gallery/spiral-cone-1.webp", "images/gallery/spiral-cone-2.webp", "images/gallery/spiral-cone-3.webp"],
    name: "קונוס ספירלה",
    category: "דקורציה",
    description: "קונוס ספירלה מודפס בתלת־ממד בעיצוב דקורטיבי.",
    priceValue: 15,
    colors: ["לבן", "שחור", "צהוב", "קשת"],
    image: "images/spiral-cone-white.jpg?v=cone-originals-20261121",
    images: {
      "לבן":"images/spiral-cone-white.jpg?v=cone-originals-20261121",
      "שחור":"images/spiral-cone-black.jpg?v=cone-originals-20261121",
      "צהוב":"images/spiral-cone-yellow.jpg?v=cone-originals-20261121",
      "קשת":"images/spiral-cone-rainbow.jpg?v=cone-originals-20261121"
    }
  },
  {
    id: "cool-desk-animal",
    gallery: ["images/gallery/cool-desk-animal-1.webp", "images/gallery/cool-desk-animal-2.webp", "images/gallery/cool-desk-animal-3.webp"],
    name: "חיית שולחן מגניבה",
    category: "דקורציה",
    description: "חיית שולחן דקורטיבית מודפסת בתלת־ממד.",
    priceValue: 45,
    colors: [],
    image: "images/cool-desk-animal.jpg?v=desk-animal-photo-20261121",
    images: {}
  },
  {
    id: "boys-surprise-egg",
    gallery: ["images/gallery/boys-surprise-egg-1.webp", "images/gallery/boys-surprise-egg-2.webp", "images/gallery/boys-surprise-egg-3.webp"],
    name: "ביצת הפתעה עם משחק מגניב בתוכה",
    category: "ילדים",
    description: "ביצת הפתעה מודפסת בתלת־ממד עם משחק מגניב בתוכה, כיפית לפתיחה ולמשחק.",
    priceValue: 20,
    colors: [],
    image: "images/boys-surprise-egg.jpg?v=egg-photo-20261121",
    images: {}
  }
];
