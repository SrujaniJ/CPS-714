// ===== QuickBite Staff Menu (S4-08) =====
// Staff-only page to manage the shared menu (S4-07) one restaurant at a time.
// S4-08: list the menu and add items. Changes are saved with saveMenuItems()
// from js/menu-data.js, so the customer menu pages show them on next load.
// Needs js/menu-data.js and js/auth.js loaded first.

const MENU_CATEGORIES = ["Starters", "Mains", "Desserts", "Drinks"];
const MAX_PRICE = 999.99;

function staffMenuPrice(amount) {
  return "$" + Number(amount).toFixed(2);
}

function menuText(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function selectedRestaurantId() {
  return Number(document.getElementById("restaurantSelect").value);
}

function restaurantItems(restaurantId) {
  return menuItems.filter((item) => item.restaurantId === restaurantId);
}

// ----- Validation -----

// Checks the form and returns { values, errors }. errors maps a field id to its message.
function readMenuForm(restaurantId, editingId) {
  const name = document.getElementById("itemName").value.trim();
  const priceText = document.getElementById("itemPrice").value.trim().replace(/^\$/, "");
  const category = document.getElementById("itemCategory").value;
  const description = document.getElementById("itemDescription").value.trim();
  const errors = {};

  if (name === "") {
    errors.itemName = "Enter a name.";
  } else if (restaurantItems(restaurantId).some((item) =>
      item.id !== editingId && item.name.toLowerCase() === name.toLowerCase())) {
    errors.itemName = "This menu already has an item with that name.";
  }

  const price = Number(priceText);
  if (priceText === "") {
    errors.itemPrice = "Enter a price.";
  } else if (!/^\d+(\.\d{1,2})?$/.test(priceText) || !(price > 0)) {
    errors.itemPrice = "Enter a price above $0, like 6.99.";
  } else if (price > MAX_PRICE) {
    errors.itemPrice = "Price can't be more than " + staffMenuPrice(MAX_PRICE) + ".";
  }

  if (!MENU_CATEGORIES.includes(category)) {
    errors.itemCategory = "Choose a category.";
  }

  return { values: { name, price: Math.round(price * 100) / 100, category, description }, errors };
}

function showFieldErrors(errors) {
  ["itemName", "itemPrice", "itemCategory", "itemDescription"].forEach(function (id) {
    const input = document.getElementById(id);
    document.getElementById(id + "-error").textContent = errors[id] || "";
    if (errors[id]) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  });
  const first = Object.keys(errors)[0];
  if (first) document.getElementById(first).focus();
}

function showFormMessage(text, isError) {
  const message = document.getElementById("formMessage");
  message.textContent = text;
  message.classList.toggle("error", Boolean(isError));
}

function nextMenuItemId() {
  return menuItems.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

// ----- List -----

function menuItemCard(item) {
  const card = document.createElement("div");
  card.className = "history-card staff-menu-item";
  card.dataset.itemId = item.id;

  const top = document.createElement("div");
  top.className = "history-top";
  top.appendChild(menuText("span", "history-number", item.name));
  top.appendChild(menuText("span", "history-total", staffMenuPrice(item.price)));
  card.appendChild(top);

  card.appendChild(menuText("p", "history-meta", item.category));
  if (item.description) card.appendChild(menuText("p", "history-items", item.description));

  return card;
}

function renderStaffMenu() {
  const restaurantId = selectedRestaurantId();
  const items = restaurantItems(restaurantId);
  const list = document.getElementById("staffMenuList");
  list.replaceChildren();

  document.getElementById("menuSummary").textContent =
    items.length === 1 ? "1 item" : items.length + " items";
  document.getElementById("menuEmpty").hidden = items.length > 0;

  MENU_CATEGORIES.forEach(function (category) {
    const inCategory = items.filter((item) => item.category === category);
    if (inCategory.length === 0) return;
    list.appendChild(menuText("h3", "staff-menu-category", category));
    inCategory.forEach((item) => list.appendChild(menuItemCard(item)));
  });
}

// ----- Add -----

function resetMenuForm() {
  document.getElementById("menuItemForm").reset();
  showFieldErrors({});
}

function addMenuItem(event) {
  event.preventDefault();
  showFormMessage("");

  const restaurantId = selectedRestaurantId();
  const { values, errors } = readMenuForm(restaurantId, null);
  showFieldErrors(errors);
  if (Object.keys(errors).length > 0) return;

  const item = {
    id: nextMenuItemId(),
    restaurantId: restaurantId,
    name: values.name,
    description: values.description,
    price: values.price,
    category: values.category,
    image: "",
    available: true
  };

  if (!saveMenuItems(menuItems.concat([item]))) {
    showFormMessage("Could not save the menu in this browser.", true);
    return;
  }

  resetMenuForm();
  renderStaffMenu();
  showFormMessage(item.name + " added to the menu.");
}

// ----- Page setup -----

function setUpStaffMenu() {
  const restaurantSelect = document.getElementById("restaurantSelect");
  restaurants.forEach(function (restaurant) {
    const option = menuText("option", "", restaurant.name);
    option.value = restaurant.id;
    restaurantSelect.appendChild(option);
  });

  const categorySelect = document.getElementById("itemCategory");
  categorySelect.appendChild(Object.assign(menuText("option", "", "Choose a category"), { value: "" }));
  MENU_CATEGORIES.forEach(function (category) {
    const option = menuText("option", "", category);
    option.value = category;
    categorySelect.appendChild(option);
  });

  restaurantSelect.addEventListener("change", function () {
    resetMenuForm();
    showFormMessage("");
    renderStaffMenu();
  });
  document.getElementById("menuItemForm").addEventListener("submit", addMenuItem);

  renderStaffMenu();
}

if (document.getElementById("staffMenuList")) {
  const username = localStorage.getItem("currentUser");

  if (username && !isStaffUser(username)) {
    window.location.href = "home.html";
  } else if (username) {
    setUpStaffMenu();
  }
  // No username: auth.js has already sent the visitor to login.html.
}
