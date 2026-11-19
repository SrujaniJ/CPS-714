// ===== QuickBite Cart =====


const CART_STORAGE_KEY = "quickbiteCart";

function getCart() {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveCart() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

// Escapes text before it goes into innerHTML. Item names come from the staff
// menu page (S4-08), so they can't be trusted as HTML.
function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// True when js/menu-data.js is on the page, so the cart can be checked against the menu.
function menuLoaded() {
    return typeof currentMenuItem === "function";
}

// Adds one of an item. Returns false, and adds nothing, if staff have marked it
// sold out or deleted it since the page loaded (S4-10).
function addItemToCart(menuItem) {
    if (menuLoaded()) {
        const current = currentMenuItem(menuItem.id);
        if (!isAvailable(current)) return false;
        menuItem = current;
    }

    const existing = cart.find((cartItem) => cartItem.id === menuItem.id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            quantity: 1
        });
    }

    saveCart();
    return true;
}

let cart = getCart();

// Brings cart names and prices in line with the current menu and returns the
// items that can't be ordered: sold out, or no longer on the menu (S4-10).
function syncCartWithMenu() {
    if (!menuLoaded()) return [];
    const unavailable = [];
    cart.forEach(function (cartItem) {
        const current = currentMenuItem(cartItem.id);
        if (current) {
            cartItem.name = current.name;
            cartItem.price = current.price;
        }
        if (!isAvailable(current)) unavailable.push(cartItem);
    });
    saveCart();
    return unavailable;
}

function unavailableReason(cartItem) {
    return currentMenuItem(cartItem.id) ? "Sold out" : "No longer on the menu";
}


// ===== Display Cart =====

function displayCart() {

    const cartItems = document.getElementById("cart-items");

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="empty-cart">
                Your cart is empty.
            </p>
        `;

        updateCartSummary();
        return;
    }

    const unavailable = syncCartWithMenu();

    cart.forEach(item => {

        const itemElement = document.createElement("div");

        itemElement.className = "cart-item";
        const notOrderable = unavailable.includes(item);
        if (notOrderable) itemElement.classList.add("unavailable");

        itemElement.innerHTML = `
            <div class="item-info">

                <div class="item-name">
                    ${escapeHtml(item.name)}
                </div>
                ${notOrderable ? `<div class="item-unavailable">${unavailableReason(item)}: remove it to check out</div>` : ""}

                <div class="item-price">
                    $${item.price.toFixed(2)}
                </div>

            </div>

            <div class="quantity-controls">

                <button
                    class="quantity-btn"
                    onclick="decreaseQuantity(${item.id})">
                    <i class="ti ti-minus" aria-hidden="true"></i>
                </button>

                <span class="quantity">
                    ${item.quantity}
                </span>

                <button
                    class="quantity-btn"
                    onclick="increaseQuantity(${item.id})">
                    <i class="ti ti-plus" aria-hidden="true"></i>
                </button>

            </div>

            <button
                class="remove-btn"
                onclick="removeItem(${item.id})">
                <i class="ti ti-trash" aria-hidden="true"></i>Remove
            </button>
        `;

        cartItems.appendChild(itemElement);
    });

    updateCartSummary();
}


// ===== S1-08: Increase Quantity =====

function increaseQuantity(id) {

    const item = cart.find(item => item.id === id);

    // No more of a sold-out or deleted item (S4-10).
    if (item && menuLoaded() && !isAvailable(currentMenuItem(id))) {
        displayCart();
        return;
    }

    if (item) {
        item.quantity++;
    }

    saveCart();
    displayCart();
}


// ===== S1-08: Decrease Quantity =====

function decreaseQuantity(id) {

    const item = cart.find(item => item.id === id);

        if (item) {

        if (item.quantity > 1) {
            item.quantity--;
            saveCart();
        } else {
            removeItem(id);
            return;
        }
    }

    displayCart();
}


// ===== S1-08: Remove Item =====

function removeItem(id) {

    cart = cart.filter(item => item.id !== id);

    saveCart();
    displayCart();
}


// ===== S1-09 & S1-10 =====

function updateCartSummary() {

    // Calculate total number of items
    const totalCount = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    // Calculate subtotal
    const subtotal = cart.reduce(
        (total, item) => total + (item.price * item.quantity),
        0
    );

    // Update item count
    document.getElementById("item-count").textContent =
        `${totalCount} ${totalCount === 1 ? "item" : "items"}`;

    // Update subtotal
    document.getElementById("subtotal").textContent =
        `$${subtotal.toFixed(2)}`;
}


// ===== Load Cart =====

if (document.getElementById("cart-items")) {
    displayCart();
}