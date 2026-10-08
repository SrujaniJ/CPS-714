// ===== QuickBite Cart =====

let cart = [
    {
        id: 1,
        name: "Classic Burger",
        price: 12.00,
        quantity: 1
    },
    {
        id: 2,
        name: "Pepperoni Pizza",
        price: 15.00,
        quantity: 2
    },
    {
        id: 3,
        name: "Coca-Cola",
        price: 3.00,
        quantity: 1
    }
];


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

    displayCart();
}


// ===== S1-08: Decrease Quantity =====

function decreaseQuantity(id) {

    const item = cart.find(item => item.id === id);

    if (item) {

        if (item.quantity > 1) {
            item.quantity--;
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

displayCart();