const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {
  if (!localStorage.getItem("currentUser")) {
    window.location.href = "login.html";
  } else {
    // Latest names and prices; items staff marked sold out or deleted (S4-10).
    const unavailable = syncCartWithMenu();
    const orderSummary = document.getElementById("orderSummary");
    let orderTotal = 0;

    if (cart.length === 0) {
      orderSummary.innerHTML = "<p class='empty-cart'>Your cart is empty.</p>";
    } else {
      let summaryHtml = "";

      cart.forEach(function (item) {
        const lineTotal = item.price * item.quantity;
        orderTotal += lineTotal;
        summaryHtml +=
          "<div class='cart-item'><div class='item-info'><div class='item-name'>" +
          escapeHtml(item.name) + " x" + item.quantity +
          "</div></div><span class='item-price'>$" + lineTotal.toFixed(2) + "</span></div>";
      });

      summaryHtml +=
        "<div class='subtotal'><span>Total</span><span>$" + orderTotal.toFixed(2) + "</span></div>";

      orderSummary.innerHTML = summaryHtml;
    }

    const deliveryMethod = document.getElementById("deliveryMethod");
    const addressFields = document.getElementById("addressFields");

    function toggleAddressFields() {
      if (deliveryMethod.value === "delivery") {
        addressFields.style.display = "block";
      } else {
        addressFields.style.display = "none";
      }
    }

    deliveryMethod.addEventListener("change", toggleAddressFields);
    toggleAddressFields();

    checkoutForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const checkoutError = document.getElementById("checkoutError");
      const method = deliveryMethod.value;
      const address = document.getElementById("address").value.trim();

      if (cart.length === 0) {
        checkoutError.textContent = "Your cart is empty.";
        checkoutError.classList.add("visible");
        return;
      }

      // Re-checked on submit: staff may have changed the menu since the page loaded.
      const stillUnavailable = syncCartWithMenu();
      if (stillUnavailable.length > 0) {
        checkoutError.textContent = "Remove these items from your cart first, they're sold out or no longer on the menu: " +
          stillUnavailable.map((item) => item.name).join(", ") + ".";
        checkoutError.classList.add("visible");
        return;
      }

      if (method === "delivery" && address === "") {
        checkoutError.textContent = "Please enter a delivery address.";
        checkoutError.classList.add("visible");
        return;
      }

      checkoutError.classList.remove("visible");
      checkoutError.textContent = "";

      const submitButton = checkoutForm.querySelector("button[type='submit']");
      submitButton.disabled = true;
      submitButton.innerHTML = '<span class="spinner" aria-hidden="true"></span>Placing order...';

      try {
        const order = await createOrder({
          items: cart,
          total: orderTotal,
          type: method,
          address: address
        });

        localStorage.removeItem(CART_STORAGE_KEY);

        window.location.href = "payment.html?order=" + encodeURIComponent(order.orderNumber);
      } catch (error) {
        checkoutError.textContent = "Could not place order. Is the backend running?";
        checkoutError.classList.add("visible");
        submitButton.disabled = false;
        submitButton.textContent = "Place Order";
      }
    });
  }
}