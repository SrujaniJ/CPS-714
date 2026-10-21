const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {
  if (!localStorage.getItem("currentUser")) {
    window.location.href = "login.html";
  } else {
    const cart = getCart();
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
          item.name + " x" + item.quantity +
          "</div></div><span class='item-price'>$" + lineTotal.toFixed(2) + "</span></div>";
      });

      summaryHtml +=
        "<div class='subtotal'><span>Total</span><span>$" + orderTotal.toFixed(2) + "</span></div>";

      orderSummary.innerHTML = summaryHtml;
    }
  }
}