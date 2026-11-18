function formatPrice(price) {
  return "$" + price.toFixed(2);
}

function getRestaurantById(id) {
  return restaurants.find((restaurant) => restaurant.id === id);
}

// Draws the given items grouped by category. S1-07 (search and filter)
// can call this again with a smaller list of items.
function renderMenu(items) {
  const menuContainer = document.getElementById("menuContainer");
  menuContainer.innerHTML = "";

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "No menu items found.";
    menuContainer.appendChild(empty);
    return;
  }

  const categories = [];
  items.forEach(function (item) {
    if (categories.indexOf(item.category) === -1) {
      categories.push(item.category);
    }
  });

  categories.forEach(function (category) {
    const section = document.createElement("div");
    section.className = "menu-category";

    const heading = document.createElement("h3");
    heading.textContent = category;
    section.appendChild(heading);

    const list = document.createElement("div");
    list.className = "menu-items";

    items
      .filter((item) => item.category === category)
      .forEach(function (item) {
        const card = document.createElement("div");
        card.className = "menu-item";

        const info = document.createElement("div");

        const name = document.createElement("p");
        name.className = "menu-item-name";
        name.textContent = item.name;

        const description = document.createElement("p");
        description.className = "menu-item-desc";
        description.textContent = item.description;

        info.appendChild(name);
        info.appendChild(description);

        const price = document.createElement("span");
        price.className = "menu-item-price";
        price.textContent = formatPrice(item.price);

        const addButton = document.createElement("button");
        addButton.type = "button";
        addButton.className = "btn-outline";
        addButton.textContent = item.available === false ? "Sold out" : "Add to Cart";
        addButton.disabled = item.available === false;
        addButton.addEventListener("click", function () {
          addItemToCart(item);
          addButton.textContent = "Added!";
          setTimeout(function () {
            addButton.textContent = "Add to Cart";
          }, 1000);
        });

        card.appendChild(info);
        card.appendChild(price);
        card.appendChild(addButton);
        list.appendChild(card);
      });

    section.appendChild(list);
    menuContainer.appendChild(section);
  });
}

// ===== Home page: list of restaurants =====
const restaurantList = document.getElementById("restaurantList");

if (restaurantList) {
  restaurants.forEach(function (restaurant) {
    const card = document.createElement("a");
    card.className = "restaurant-card";
    card.href = "menu.html?restaurant=" + restaurant.id;

    const tag = document.createElement("span");
    tag.className = "cuisine-tag";
    tag.textContent = restaurant.cuisine;

    const name = document.createElement("h3");
    name.textContent = restaurant.name;

    const description = document.createElement("p");
    description.textContent = restaurant.description;

    card.appendChild(tag);
    card.appendChild(name);
    card.appendChild(description);
    restaurantList.appendChild(card);
  });
}

// ===== Menu page: menu for one restaurant =====
const menuContainer = document.getElementById("menuContainer");

if (menuContainer) {
  if (!localStorage.getItem("currentUser")) {
    window.location.href = "login.html";
  } else {
    const params = new URLSearchParams(window.location.search);
    const restaurantId = Number(params.get("restaurant"));
    const restaurant = getRestaurantById(restaurantId);

    if (!restaurant) {
      window.location.href = "home.html";
    } else {
      document.getElementById("restaurantName").textContent = restaurant.name;
      document.getElementById("restaurantCuisine").textContent = restaurant.cuisine;
      document.getElementById("restaurantDescription").textContent = restaurant.description;
      document.title = restaurant.name + " - QuickBite";

      const savedMenu = localStorage.getItem("quickbite-staff-menu-v1");
      let activeMenu = menuItems;

      if (savedMenu !== null) {
        try {
          const parsed = JSON.parse(savedMenu);
          if (Array.isArray(parsed)) {
            activeMenu = parsed;
          }
        } catch (error) {
          console.warn("Could not load staff menu:", error);
        }
      }

      const restaurantItems = activeMenu.filter(
        (item) => item.restaurantId === restaurant.id
      );

      const searchInput = document.getElementById("searchInput");
      const categoryFilters = document.getElementById("categoryFilters");
      let selectedCategory = "All";

      // Shows only the items that match the search text and the selected category.
      function applyFilters() {
        const query = searchInput.value.trim().toLowerCase();

        const filtered = restaurantItems.filter(function (item) {
          const matchesCategory =
            selectedCategory === "All" || item.category === selectedCategory;
          const matchesSearch =
            item.name.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query);
          return matchesCategory && matchesSearch;
        });

        renderMenu(filtered);
      }

      // One button per category in this restaurant, plus "All".
      const filterNames = ["All"];
      restaurantItems.forEach(function (item) {
        if (filterNames.indexOf(item.category) === -1) {
          filterNames.push(item.category);
        }
      });

      filterNames.forEach(function (filterName) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "filter-btn";
        button.textContent = filterName;

        if (filterName === selectedCategory) {
          button.classList.add("active");
        }

        button.addEventListener("click", function () {
          selectedCategory = filterName;
          const allButtons = categoryFilters.querySelectorAll(".filter-btn");
          allButtons.forEach(function (other) {
            other.classList.remove("active");
          });
          button.classList.add("active");
          applyFilters();
        });

        categoryFilters.appendChild(button);
      });

      searchInput.addEventListener("input", applyFilters);

      renderMenu(restaurantItems);
    }
  }
}
