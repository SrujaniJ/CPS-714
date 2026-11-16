// ===== QuickBite Staff Orders (S4-04) =====
// Staff dashboard: lists paid orders that still need work, oldest first, so
// staff prepare them in the order they came in. Reads GET /api/orders/queue.
// Needs js/menu-data.js, js/auth.js and js/order-data.js loaded first.
// Customers are sent back to home.html; logged-out visitors to login (auth.js).

// New orders appear without reloading the page.
const QUEUE_REFRESH_MS = 10000;

// Label staff see for each staff status; null means staff haven't acted yet.
const STAFF_STATUS_LABELS = {
  ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  OUT_FOR_DELIVERY: "Out for delivery",
  READY_FOR_PICKUP: "Ready for pickup"
};

function staffStatusLabel(order) {
  return STAFF_STATUS_LABELS[order.staffStatus] || "New";
}

function staffPrice(amount) {
  return "$" + Number(amount).toFixed(2);
}

function minutesAgo(time) {
  const minutes = Math.max(0, Math.floor((Date.now() - time) / 60000));
  if (minutes === 0) return "just now";
  return minutes === 1 ? "1 min ago" : minutes + " min ago";
}

function placedAt(time) {
  return new Date(time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) +
    " (" + minutesAgo(time) + ")";
}

// Restaurant of the order, from its first item (orders hold items from one menu).
function restaurantName(order) {
  const first = (order.items || [])[0];
  if (!first) return "";
  const menuItem = menuItems.find((m) => m.id === first.menuItemId);
  const restaurant = menuItem && restaurants.find((r) => r.id === menuItem.restaurantId);
  return restaurant ? restaurant.name : "";
}

function textElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function orderCard(order) {
  const card = document.createElement("div");
  card.className = "history-card staff-order";
  card.dataset.orderNumber = order.orderNumber;

  const top = document.createElement("div");
  top.className = "history-top";
  top.appendChild(textElement("span", "history-number", "Order #" + order.orderNumber));
  const badge = textElement("span", "status-badge", staffStatusLabel(order));
  badge.classList.add(order.staffStatus ? "status-" + order.staffStatus.toLowerCase() : "status-new");
  top.appendChild(badge);
  card.appendChild(top);

  const restaurant = restaurantName(order);
  const pickup = String(order.type || "").toLowerCase().includes("pick");
  const meta = [
    "Placed " + placedAt(order.createdAt),
    pickup ? "Pickup" : "Delivery to " + (order.address || "(no address)"),
    "Customer: " + order.username
  ];
  if (restaurant) meta.unshift(restaurant);
  card.appendChild(textElement("p", "history-meta", meta.join(" · ")));

  const items = (order.items || [])
    .map((item) => item.quantity + " x " + item.name)
    .join(", ");
  card.appendChild(textElement("p", "history-items", items || "No items"));
  card.appendChild(textElement("p", "history-total", staffPrice(order.total)));

  return card;
}

function showQueue(orders) {
  const list = document.getElementById("staffQueue");
  const message = document.getElementById("queueMessage");
  const summary = document.getElementById("queueSummary");

  list.replaceChildren();
  const newCount = orders.filter((order) => !order.staffStatus).length;
  summary.textContent = orders.length === 1 ? "1 order in progress" : orders.length + " orders in progress";
  if (newCount > 0) summary.textContent += ", " + newCount + " new";

  if (orders.length === 0) {
    message.textContent = "No orders waiting. New paid orders will appear here.";
    message.hidden = false;
    return;
  }

  message.hidden = true;
  orders.forEach((order) => list.appendChild(orderCard(order)));
}

function showQueueError() {
  document.getElementById("queueSummary").textContent = "";
  const message = document.getElementById("queueMessage");
  message.textContent = "Could not load orders. Is the backend running?";
  message.hidden = false;
}

async function loadQueue() {
  try {
    showQueue(await getStaffQueue());
  } catch (error) {
    showQueueError();
  }
}

if (document.getElementById("staffQueue")) {
  const username = localStorage.getItem("currentUser");

  if (username && !isStaffUser(username)) {
    window.location.href = "home.html";
  } else if (username) {
    loadQueue();
    setInterval(loadQueue, QUEUE_REFRESH_MS);
  }
  // No username: auth.js has already sent the visitor to login.html.
}
