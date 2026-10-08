const restaurants = [
  { id: 1, name: "Bella Tavola", cuisine: "Italian", description: "Wood-fired pizza, fresh pasta and classic desserts." },
  { id: 2, name: "Casa Taquera", cuisine: "Mexican", description: "Street-style tacos, burritos and house-made churros." },
  { id: 3, name: "Olive & Thyme", cuisine: "Mediterranean", description: "Grilled meats, mezze and fresh Greek favourites." }
];
 
const menuItems = [
  // ===== Bella Tavola (Italian) =====
  { id: 1, restaurantId: 1, name: "Bruschetta", description: "Grilled ciabatta with tomato, garlic, basil and olive oil.", price: 7.99, category: "Starters" },
  { id: 2, restaurantId: 1, name: "Caprese Salad", description: "Fresh mozzarella, tomato and basil with balsamic glaze.", price: 8.99, category: "Starters" },
  { id: 3, restaurantId: 1, name: "Margherita Pizza", description: "Tomato sauce, fresh mozzarella and basil.", price: 13.99, category: "Mains" },
  { id: 4, restaurantId: 1, name: "Spaghetti Carbonara", description: "Spaghetti with egg, pecorino, black pepper and pancetta.", price: 15.49, category: "Mains" },
  { id: 5, restaurantId: 1, name: "Chicken Parmigiana", description: "Breaded chicken with marinara and melted mozzarella.", price: 16.99, category: "Mains" },
  { id: 6, restaurantId: 1, name: "Tiramisu", description: "Espresso-soaked ladyfingers with mascarpone cream.", price: 6.99, category: "Desserts" },
  { id: 7, restaurantId: 1, name: "Panna Cotta", description: "Vanilla cream pudding with berry sauce.", price: 6.49, category: "Desserts" },
  { id: 8, restaurantId: 1, name: "Sparkling Water", description: "Italian sparkling mineral water, 500 ml.", price: 3.49, category: "Drinks" },
  { id: 9, restaurantId: 1, name: "Limonata", description: "Sparkling Italian lemon soda.", price: 3.99, category: "Drinks" },
 
  // ===== Casa Taquera (Mexican) =====
  { id: 10, restaurantId: 2, name: "Chips and Guacamole", description: "Fresh guacamole with crispy tortilla chips.", price: 7.49, category: "Starters" },
  { id: 11, restaurantId: 2, name: "Loaded Nachos", description: "Tortilla chips with cheese, beans, jalapenos and pico de gallo.", price: 9.99, category: "Starters" },
  { id: 12, restaurantId: 2, name: "Carne Asada Tacos", description: "Three grilled steak tacos with onion and cilantro.", price: 13.49, category: "Mains" },
  { id: 13, restaurantId: 2, name: "Chicken Burrito", description: "Grilled chicken, rice, beans, cheese and salsa in a flour tortilla.", price: 12.99, category: "Mains" },
  { id: 14, restaurantId: 2, name: "Veggie Quesadilla", description: "Grilled peppers, corn and melted cheese in a crisp tortilla.", price: 11.49, category: "Mains" },
  { id: 15, restaurantId: 2, name: "Churros", description: "Cinnamon sugar churros with chocolate dipping sauce.", price: 5.99, category: "Desserts" },
  { id: 16, restaurantId: 2, name: "Tres Leches Cake", description: "Sponge cake soaked in three milks with whipped cream.", price: 6.49, category: "Desserts" },
  { id: 17, restaurantId: 2, name: "Horchata", description: "Chilled rice and cinnamon drink.", price: 3.99, category: "Drinks" },
  { id: 18, restaurantId: 2, name: "Lime Soda", description: "Sparkling lime soda over ice.", price: 3.49, category: "Drinks" },
 
  // ===== Olive & Thyme (Mediterranean) =====
  { id: 19, restaurantId: 3, name: "Hummus and Pita", description: "Creamy chickpea hummus with warm pita bread.", price: 7.49, category: "Starters" },
  { id: 20, restaurantId: 3, name: "Falafel Bites", description: "Crispy chickpea falafel with tahini sauce.", price: 8.49, category: "Starters" },
  { id: 21, restaurantId: 3, name: "Chicken Shawarma Wrap", description: "Spiced chicken, garlic sauce, pickles and lettuce in a warm wrap.", price: 12.99, category: "Mains" },
  { id: 22, restaurantId: 3, name: "Lamb Souvlaki Plate", description: "Grilled lamb skewers with rice, tzatziki and salad.", price: 16.49, category: "Mains" },
  { id: 23, restaurantId: 3, name: "Greek Salad Bowl", description: "Tomato, cucumber, olives, feta and oregano dressing.", price: 11.99, category: "Mains" },
  { id: 24, restaurantId: 3, name: "Baklava", description: "Layered filo pastry with nuts and honey syrup.", price: 5.99, category: "Desserts" },
  { id: 25, restaurantId: 3, name: "Greek Yogurt with Honey", description: "Thick yogurt topped with honey and walnuts.", price: 5.49, category: "Desserts" },
  { id: 26, restaurantId: 3, name: "Mint Lemonade", description: "Fresh lemonade with crushed mint.", price: 3.99, category: "Drinks" },
  { id: 27, restaurantId: 3, name: "Iced Mint Tea", description: "Chilled black tea with fresh mint.", price: 3.49, category: "Drinks" }
];
 