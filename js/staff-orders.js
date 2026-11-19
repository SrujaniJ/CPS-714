// ===== QuickBite Staff Orders (S4-04, S4-05) =====
// Staff dashboard: lists paid orders that still need work, oldest first, so
// staff prepare them in the order they came in. Reads GET /api/orders/queue.
// S4-05: each card has the buttons for its next step, which call
// PATCH /api/orders/{number}/status. The customer's tracking page reads the
// same status (S4-02).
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

// Readable label for any status, including ones not shown as a badge
// (DELIVERED, PICKED_UP, REJECTED), for the toast shown after an action.
function friendlyStatusLabel(status) {
  if (STAFF_STATUS_LABELS[status]) return STAFF_STATUS_LABELS[status];
  return status.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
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

// The next step(s) staff can take, matching the backend's allowed transitions
// (OrderService.allowedNextStatuses). Reject is only offered on new orders.
function nextActions(order) {
  const pickup = String(order.type || "").toLowerCase().includes("pick");
  switch (order.staffStatus) {
    case null:
    case undefined:
      return [
        { status: "ACCEPTED", label: "Accept", icon: "ti-check" },
        { status: "REJECTED", label: "Reject", reject: true, icon: "ti-x" }
      ];
    case "ACCEPTED":
      return [{ status: "PREPARING", label: "Start preparing" }];
    case "PREPARING":
      return pickup
        ? [{ status: "READY_FOR_PICKUP", label: "Ready for pickup" }]
        : [{ status: "OUT_FOR_DELIVERY", label: "Out for delivery" }];
    case "OUT_FOR_DELIVERY":
      return [{ status: "DELIVERED", label: "Mark delivered" }];
    case "READY_FOR_PICKUP":
      return [{ status: "PICKED_UP", label: "Mark picked up" }];
    default:
      return [];
  }
}

// While a request is running or a reject is waiting for confirmation, the
// 10s refresh is skipped so it doesn't redraw the card under the staff member.
let queueBusy = false;

function actionButton(text, className, icon) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  if (icon) {
    button.innerHTML = '<i class="ti ' + icon + '" aria-hidden="true"></i>' + text;
  } else {
    button.textContent = text;
  }
  return button;
}

function cardNote(card, text) {
  let note = card.querySelector(".history-note");
  if (!note) {
    note = textElement("p", "history-note", "");
    card.appendChild(note);
  }
  note.textContent = text;
}

async function applyStatus(order, status, card) {
  queueBusy = true;
  card.querySelectorAll("button").forEach((button) => { button.disabled = true; });
  try {
    await updateStaffStatus(order.orderNumber, status);
    queueBusy = false;
    showToast("Order #" + order.orderNumber + " updated to " + friendlyStatusLabel(status) + ".", status === "REJECTED" ? "error" : "success");
    await loadQueue();
  } catch (error) {
    queueBusy = false;
    if (error.status === 409 || error.status === 404) {
      // Someone else already moved or removed it: show the latest queue, then the reason.
      await loadQueue();
      const fresh = document.querySelector('[data-order-number="' + order.orderNumber + '"]');
      if (fresh) cardNote(fresh, "This order was already updated somewhere else. Its latest status is shown.");
    } else {
      card.querySelectorAll("button").forEach((button) => { button.disabled = false; });
      cardNote(card, error.message || "Could not update the order. Is the backend running?");
    }
  }
}

// Reject asks for a second click on the page (no browser dialog).
function askToReject(order, card, actions) {
  queueBusy = true;
  actions.replaceChildren();
  actions.appendChild(textElement("span", "staff-confirm-text", "Reject this order?"));

  const confirm = actionButton("Yes, reject", "btn-primary staff-action staff-reject", "ti-check");
  confirm.addEventListener("click", () => applyStatus(order, "REJECTED", card));
  const cancel = actionButton("Cancel", "btn-outline staff-action", "ti-x");
  cancel.addEventListener("click", () => {
    queueBusy = false;
    fillActions(order, card, actions);
  });

  actions.appendChild(confirm);
  actions.appendChild(cancel);
}

function fillActions(order, card, actions) {
  actions.replaceChildren();
  nextActions(order).forEach((action) => {
    const button = actionButton(action.label,
      action.reject ? "btn-outline staff-action" : "btn-primary staff-action",
      action.icon);
    button.dataset.status = action.status;
    button.addEventListener("click", () => {
      if (action.reject) {
        askToReject(order, card, actions);
      } else {
        applyStatus(order, action.status, card);
      }
    });
    actions.appendChild(button);
  });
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

  const actions = document.createElement("div");
  actions.className = "history-actions staff-actions";
  fillActions(order, card, actions);
  card.appendChild(actions);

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
    setInterval(() => {
      if (!queueBusy) loadQueue();
    }, QUEUE_REFRESH_MS);
  }
  // No username: auth.js has already sent the visitor to login.html.
}
