// ===== QuickBite Order History (S3-08) =====
// Lists the logged-in user's past orders on the profile page, newest first.
// Needs js/order-data.js loaded first (readSavedOrders).
// Orders without a username (saved before Sprint 3) are skipped.

const historyList = document.getElementById("orderHistory");

function historyPrice(amount) {
  return "$" + Number(amount).toFixed(2);
}

function historyDate(time) {
  return new Date(time).toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function myOrders(username) {
  return readSavedOrders()
    .filter((order) => order.username === username && order.orderNumber)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function historyLink(text, href) {
  const link = document.createElement("a");
  link.className = "btn-outline";
  link.textContent = text;
  link.href = href;
  return link;
}

function renderOrderCard(order) {
  const card = document.createElement("div");
  card.className = "history-card";

  const top = document.createElement("div");
  top.className = "history-top";

  const number = document.createElement("span");
  number.className = "history-number";
  number.textContent = order.orderNumber;

  const total = document.createElement("span");
  total.className = "history-total";
  total.textContent = historyPrice(order.total);

  top.appendChild(number);
  top.appendChild(total);

  const meta = document.createElement("p");
  meta.className = "history-meta";
  const type = order.type === "delivery" ? "Delivery" : "Pickup";
  const payment = order.paid ? "Paid" + (order.last4 ? " (card ending " + order.last4 + ")" : "") : "Not paid";
  meta.textContent = historyDate(order.createdAt) + " · " + type + " · " + payment;

  const items = document.createElement("p");
  items.className = "history-items";
  items.textContent = (order.items || [])
    .map((item) => (item.quantity || 1) + " × " + item.name)
    .join(", ");

  const actions = document.createElement("div");
  actions.className = "history-actions";
  const id = encodeURIComponent(order.orderNumber);
  actions.appendChild(historyLink("View", "confirmation.html?order=" + id));
  actions.appendChild(historyLink("Track", "track-order.html?order=" + id));

  card.appendChild(top);
  card.appendChild(meta);
  card.appendChild(items);
  card.appendChild(actions);
  return card;
}

if (historyList) {
  const username = localStorage.getItem("currentUser");

  if (username) {
    const orders = myOrders(username);

    if (orders.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-message";
      empty.textContent = "You haven't placed any orders yet.";
      historyList.appendChild(empty);
    } else {
      orders.forEach((order) => historyList.appendChild(renderOrderCard(order)));
    }
  }
}
