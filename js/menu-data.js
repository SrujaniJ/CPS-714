const restaurants = [
  { id: 1, name: "Bella Tavola", cuisine: "Italian", description: "Wood-fired pizza, fresh pasta and classic desserts.", image: "images/restaurant-1.jpg" },
  { id: 2, name: "Casa Taquera", cuisine: "Mexican", description: "Street-style tacos, burritos and house-made churros.", image: "images/restaurant-2.jpg" },
  { id: 3, name: "Olive & Thyme", cuisine: "Mediterranean", description: "Grilled meats, mezze and fresh Greek favourites.", image: "images/restaurant-3.jpg" }
];

// Built-in menu. Seeds the shared menu below on first load; edit it here only
// for changes every browser should get (bump MENU_DATA_VERSION when you do).
const defaultMenuItems = [
  // ===== Bella Tavola (Italian) =====
  { id: 1, restaurantId: 1, name: "Bruschetta", description: "Grilled ciabatta with tomato, garlic, basil and olive oil.", price: 7.99, category: "Starters", image: "images/item-1.jpg" },
  { id: 2, restaurantId: 1, name: "Caprese Salad", description: "Fresh mozzarella, tomato and basil with balsamic glaze.", price: 8.99, category: "Starters", image: "images/item-2.jpg" },
  { id: 3, restaurantId: 1, name: "Margherita Pizza", description: "Tomato sauce, fresh mozzarella and basil.", price: 13.99, category: "Mains", image: "images/item-3.jpg" },
  { id: 4, restaurantId: 1, name: "Spaghetti Carbonara", description: "Spaghetti with egg, pecorino, black pepper and pancetta.", price: 15.49, category: "Mains", image: "images/item-4.jpg" },
  { id: 5, restaurantId: 1, name: "Chicken Parmigiana", description: "Breaded chicken with marinara and melted mozzarella.", price: 16.99, category: "Mains", image: "images/item-5.jpg" },
  { id: 6, restaurantId: 1, name: "Tiramisu", description: "Espresso-soaked ladyfingers with mascarpone cream.", price: 6.99, category: "Desserts", image: "images/item-6.jpg" },
  { id: 7, restaurantId: 1, name: "Panna Cotta", description: "Vanilla cream pudding with berry sauce.", price: 6.49, category: "Desserts", image: "images/item-7.jpg" },
  { id: 8, restaurantId: 1, name: "Sparkling Water", description: "Italian sparkling mineral water, 500 ml.", price: 3.49, category: "Drinks", image: "images/item-8.jpg" },
  { id: 9, restaurantId: 1, name: "Limonata", description: "Sparkling Italian lemon soda.", price: 3.99, category: "Drinks", image: "images/item-9.jpg" },

  // ===== Casa Taquera (Mexican) =====
  { id: 10, restaurantId: 2, name: "Chips and Guacamole", description: "Fresh guacamole with crispy tortilla chips.", price: 7.49, category: "Starters", image: "images/item-10.jpg" },
  { id: 11, restaurantId: 2, name: "Loaded Nachos", description: "Tortilla chips with cheese, beans, jalapenos and pico de gallo.", price: 9.99, category: "Starters", image: "images/item-11.jpg" },
  { id: 12, restaurantId: 2, name: "Carne Asada Tacos", description: "Three grilled steak tacos with onion and cilantro.", price: 13.49, category: "Mains", image: "images/item-12.jpg" },
  { id: 13, restaurantId: 2, name: "Chicken Burrito", description: "Grilled chicken, rice, beans, cheese and salsa in a flour tortilla.", price: 12.99, category: "Mains", image: "images/item-13.jpg" },
  { id: 14, restaurantId: 2, name: "Veggie Quesadilla", description: "Grilled peppers, corn and melted cheese in a crisp tortilla.", price: 11.49, category: "Mains", image: "images/item-14.jpg" },
  { id: 15, restaurantId: 2, name: "Churros", description: "Cinnamon sugar churros with chocolate dipping sauce.", price: 5.99, category: "Desserts", image: "images/item-15.jpg" },
  { id: 16, restaurantId: 2, name: "Tres Leches Cake", description: "Sponge cake soaked in three milks with whipped cream.", price: 6.49, category: "Desserts", image: "images/item-16.jpg" },
  { id: 17, restaurantId: 2, name: "Horchata", description: "Chilled rice and cinnamon drink.", price: 3.99, category: "Drinks", image: "images/item-17.jpg" },
  { id: 18, restaurantId: 2, name: "Lime Soda", description: "Sparkling lime soda over ice.", price: 3.49, category: "Drinks", image: "images/item-18.jpg" },

  // ===== Olive & Thyme (Mediterranean) =====
  { id: 19, restaurantId: 3, name: "Hummus and Pita", description: "Creamy chickpea hummus with warm pita bread.", price: 7.49, category: "Starters", image: "images/item-19.jpg" },
  { id: 20, restaurantId: 3, name: "Falafel Bites", description: "Crispy chickpea falafel with tahini sauce.", price: 8.49, category: "Starters", image: "images/item-20.jpg" },
  { id: 21, restaurantId: 3, name: "Chicken Shawarma Wrap", description: "Spiced chicken, garlic sauce, pickles and lettuce in a warm wrap.", price: 12.99, category: "Mains", image: "images/item-21.jpg" },
  { id: 22, restaurantId: 3, name: "Lamb Souvlaki Plate", description: "Grilled lamb skewers with rice, tzatziki and salad.", price: 16.49, category: "Mains", image: "images/item-22.jpg" },
  { id: 23, restaurantId: 3, name: "Greek Salad Bowl", description: "Tomato, cucumber, olives, feta and oregano dressing.", price: 11.99, category: "Mains", image: "images/item-23.jpg" },
  { id: 24, restaurantId: 3, name: "Baklava", description: "Layered filo pastry with nuts and honey syrup.", price: 5.99, category: "Desserts", image: "images/item-24.jpg" },
  { id: 25, restaurantId: 3, name: "Greek Yogurt with Honey", description: "Thick yogurt topped with honey and walnuts.", price: 5.49, category: "Desserts", image: "images/item-25.jpg" },
  { id: 26, restaurantId: 3, name: "Mint Lemonade", description: "Fresh lemonade with crushed mint.", price: 3.99, category: "Drinks", image: "images/item-26.jpg" },
  { id: 27, restaurantId: 3, name: "Iced Mint Tea", description: "Chilled black tea with fresh mint.", price: 3.49, category: "Drinks", image: "images/item-27.jpg" }
];

// ===== Shared menu (S4-07) =====
// The menu every page reads, kept in localStorage under "quickbiteMenu" as
// { version, items } so staff edits (S4-08 to S4-10) show on the customer pages.
// First load, unreadable data, or a different MENU_DATA_VERSION -> reseeded from
// defaultMenuItems (this drops staff edits, so only bump the version on purpose).
const MENU_STORAGE_KEY = "quickbiteMenu";
const MENU_DATA_VERSION = 1;

function loadMenuItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(MENU_STORAGE_KEY));
    if (saved && saved.version === MENU_DATA_VERSION && Array.isArray(saved.items)) {
      return saved.items;
    }
  } catch (error) {
    // unreadable data: fall through and reseed
  }
  const seeded = defaultMenuItems.map((item) => ({ ...item, available: true }));
  writeMenuItems(seeded);
  return seeded;
}

function writeMenuItems(items) {
  try {
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify({ version: MENU_DATA_VERSION, items: items }));
    return true;
  } catch (error) {
    return false;
  }
}

// Same name every page already uses; now filled from the shared menu.
const menuItems = loadMenuItems();

// Saves a new menu for every page. Updates menuItems in place, so pages that
// already loaded it see the change. Returns false if the browser refused to save.
function saveMenuItems(items) {
  if (!writeMenuItems(items)) return false;
  menuItems.splice(0, menuItems.length, ...items);
  return true;
}

// ----- Availability (S4-10) -----

// True when the item exists and staff haven't marked it sold out.
function isAvailable(menuItem) {
  return Boolean(menuItem) && menuItem.available !== false;
}

// The current menu entry for an id, read fresh from storage so a change staff
// made in another tab counts. Returns undefined if the item was deleted.
function currentMenuItem(id) {
  return loadMenuItems().find((item) => item.id === id);
}

