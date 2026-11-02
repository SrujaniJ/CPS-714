// ===== QuickBite Order Confirmation =====
// Shows the order number, order summary and estimated time once an order is placed.
//
// How the page finds the order:
//   1. confirmation.html?order=<order id>   (checkout should redirect here)
//   2. otherwise, the current user's most recent order
// Orders are read from localStorage key "quickbiteOrders" (array of orders).

const ORDERS_KEY = "quickbiteOrders";
const ESTIMATED_MINUTES = { pickup: 20, delivery: 40 };
const DEFAULT_MINUTES = 30;

function readOrders() {
  try {
    const stored = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    return [];
  }
}

function writeOrders(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

// ----- Small helpers that accept slightly different field names -----

function orderNumberOf(order) {
  return order.orderNumber || order.id || order.orderId || null;
}

function orderTimeOf(order) {
  const value = order.createdAt || order.timestamp || order.placedAt || order.date;
  const time = typeof value === "number" ? value : Date.parse(value);
  return isNaN(time) ? null : time;
}

function orderTypeOf(order) {
  const type = String(order.orderType || order.type || order.deliveryType || "").toLowerCase();
  if (type.indexOf("deliver") !== -1) return "delivery";
  if (type.indexOf("pick") !== -1) return "pickup";
  return null;
}

function orderItemsOf(order) {
  const items = order.items || order.cart || [];
  return Array.isArray(items) ? items : [];
}

function orderTotalOf(order) {
  if (typeof order.total === "number") return order.total;
  if (typeof order.subtotal === "number") return order.subtotal;
  return orderItemsOf(order).reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity || 1),
    0
  );
}

function formatAddress(address) {
  if (!address) return "";
  if (typeof address === "string") return address;
  return [address.street, address.city, address.postalCode].filter(Boolean).join(", ");
}

function formatPrice(amount) {
  return "$" + Number(amount).toFixed(2);
}

function formatTime(time) {
  return new Date(time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

// ----- Generated order number -----

// Makes a readable order number, e.g. QB-482913, that no saved order already uses.
function generateOrderNumber(orders) {
  const used = orders.map(orderNumberOf);
  let number;
  do {
    number = "QB-" + Math.floor(100000 + Math.random() * 900000);
  } while (used.indexOf(number) !== -1);
  return number;
}

// Gives the order an order number (and a timestamp if it has none) and saves it back,
// so a refresh shows the same number.
function ensureOrderNumber(order, orders) {
  let changed = false;
  if (!order.orderNumber) {
    order.orderNumber = generateOrderNumber(orders);
    changed = true;
  }
  if (orderTimeOf(order) === null) {
    order.createdAt = Date.now();
    changed = true;
  }
  if (changed) writeOrders(orders);
  return order;
}

// ----- Finding the order to show -----

function findOrder(orders, requestedId, username) {
  if (requestedId) {
    const match = orders.find(
      (order) => order.orderNumber === requestedId || order.id === requestedId || order.orderId === requestedId
    );
    if (match) return match;
  }

  const mine = orders.filter((order) => !order.username || order.username === username);
  if (mine.length === 0) return null;

  // Newest order by time; if times are missing, the last one saved.
  return mine.reduce((latest, order) =>
    (orderTimeOf(order) || 0) >= (orderTimeOf(latest) || 0) ? order : latest
  );
}

// ----- Drawing the page -----

function showMissing() {
  document.getElementById("confirmationContent").hidden = true;
  document.getElementById("noOrder").hidden = false;
}

function showOrder(order) {
  const type = orderTypeOf(order);
  const minutes = ESTIMATED_MINUTES[type] || DEFAULT_MINUTES;
  const placedAt = orderTimeOf(order);
  const number = orderNumberOf(order);

  document.getElementById("orderNumber").textContent = number;
  document.getElementById("placedAt").textContent = formatTime(placedAt);
  document.getElementById("orderType").textContent =
    type === "delivery" ? "Delivery" : type === "pickup" ? "Pickup" : "Order";
  document.getElementById("estimatedTime").textContent =
    minutes + " min (around " + formatTime(placedAt + minutes * 60000) + ")";

  const address = formatAddress(order.address);
  if (type === "delivery" && address) {
    document.getElementById("addressRow").hidden = false;
    document.getElementById("deliveryAddress").textContent = address;
  }

  const list = document.getElementById("orderItems");
  list.innerHTML = "";
  let count = 0;

  orderItemsOf(order).forEach(function (item) {
    const quantity = Number(item.quantity || 1);
    count += quantity;

    const row = document.createElement("div");
    row.className = "summary-item";

    const name = document.createElement("span");
    name.textContent = quantity + " × " + item.name;

    const price = document.createElement("span");
    price.textContent = formatPrice(Number(item.price) * quantity);

    row.appendChild(name);
    row.appendChild(price);
    list.appendChild(row);
  });

  // Payment (S3-04): paid orders show the last 4 digits; unpaid ones get a Pay now link.
  const paymentStatus = document.getElementById("paymentStatus");
  if (order.paid) {
    paymentStatus.textContent = order.last4 ? "Paid, card ending " + order.last4 : "Paid";
  } else {
    paymentStatus.textContent = "Not paid";
    paymentStatus.classList.add("unpaid");
    const payLink = document.getElementById("payLink");
    payLink.href = "payment.html?order=" + encodeURIComponent(number);
    payLink.hidden = false;
    document.getElementById("trackLink").hidden = true;
    const check = document.querySelector(".confirm-check");
    check.textContent = "!";
    check.classList.add("pending");
    document.querySelector(".confirm-header h2").textContent = "Payment needed";
    document.querySelector(".confirm-subtitle").textContent =
      "Your order is saved. Pay to send it to the restaurant.";
  }

  document.getElementById("itemCount").textContent = count + (count === 1 ? " item" : " items");
  document.getElementById("orderTotal").textContent = formatPrice(orderTotalOf(order));
  // Tracking looks orders up by the id Place Order saved; fall back to our order number.
  const trackId = order.id || order.orderId || number;
    document.getElementById("trackLink").href = "track-order.html?order=" + encodeURIComponent(trackId);
  document.title = "Order " + number + " - QuickBite";
}

// ----- Page start -----

if (document.getElementById("confirmationContent")) {
  const username = localStorage.getItem("currentUser");

  if (!username) {
    window.location.href = "login.html";
  } else {
    const orders = readOrders();
    const requestedId = new URLSearchParams(window.location.search).get("order");
    const order = findOrder(orders, requestedId, username);

    if (order && orderItemsOf(order).length > 0) {
      showOrder(ensureOrderNumber(order, orders));
    } else {
      showMissing();
    }
  }
}
