// ===== QuickBite Cart =====


const CART_STORAGE_KEY = "quickbiteCart";

function getCart() {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveCart() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function addItemToCart(menuItem) {
    const savedMenu = localStorage.getItem("quickbite-staff-menu-v1");

    if (savedMenu !== null) {
        try {
            const activeMenu = JSON.parse(savedMenu);

            if (Array.isArray(activeMenu)) {
                const currentItem = activeMenu.find(
                    item => item.id === menuItem.id
                );

                if (!currentItem || currentItem.available === false) {
                    alert("This item is sold out or no longer available.");
                    return;
                }

                menuItem = currentItem;
            }
        } catch (error) {
            console.warn("Could not check menu availability:", error);
            return;
        }
    }

    if (menuItem.available === false) {
        alert("This item is sold out.");
        return;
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
}

let cart = getCart();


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

    cart.forEach(item => {

        const itemElement = document.createElement("div");

        itemElement.className = "cart-item";

        itemElement.innerHTML = `
            <div class="item-info">

                <div class="item-name">
                    ${item.name}
                </div>

                <div class="item-price">
                    $${item.price.toFixed(2)}
                </div>

            </div>

            <div class="quantity-controls">

                <button
                    class="quantity-btn"
                    onclick="decreaseQuantity(${item.id})">
                    −
                </button>

                <span class="quantity">
                    ${item.quantity}
                </span>

                <button
                    class="quantity-btn"
                    onclick="increaseQuantity(${item.id})">
                    +
                </button>

            </div>

            <button
                class="remove-btn"
                onclick="removeItem(${item.id})">
                Remove
            </button>
        `;

        cartItems.appendChild(itemElement);
    });

    updateCartSummary();
}


// ===== S1-08: Increase Quantity =====

function increaseQuantity(id) {

    const item = cart.find(item => item.id === id);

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