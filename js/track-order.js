const ORDERS_KEY = "quickbiteOrders";

function readOrders() {
  try {
    const stored = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    return [];
  }
}

function orderNumberOf(order) {
  return order.orderNumber || order.id || order.orderId || null;
}

function orderTimeOf(order) {
  const value = order.createdAt || order.timestamp || order.placedAt || order.date;
  const time = typeof value === "number" ? value : Date.parse(value);
  return isNaN(time) ? null : time;
}

function orderTypeOf(order) {
  const type = String(order.type || order.orderType || order.deliveryType || "").toLowerCase();
  if (type.indexOf("pick") !== -1) return "pickup";
  return "delivery";
}

function findOrder(orders, requestedId, username) {
  if (requestedId) {
    const match = orders.find((order) => orderNumberOf(order) === requestedId);
    if (match) return match;
  }

  const mine = orders.filter((order) => !order.username || order.username === username);
  if (mine.length === 0) return null;

  return mine.reduce((latest, order) =>
    (orderTimeOf(order) || 0) >= (orderTimeOf(latest) || 0) ? order : latest
  );
}

function getStatusForOrder(order) {
  const type = orderTypeOf(order);
  const steps = type === "pickup"
    ? ["Order Placed", "Preparing", "Ready for Pickup"]
    : ["Order Placed", "Preparing", "Out for Delivery", "Delivered"];

  // Not paid yet: the restaurant hasn't started, so the order stays at step 1.
  // (Orders from before Sprint 3 have no paid field and are treated as paid.)
  if (order.paid === false) {
    return { label: "Awaiting payment", stepIndex: 0, steps: steps, unpaid: true };
  }

  // The simulated timeline starts when the order was paid (or placed, for old orders).
  const startedAt = order.paidAt || orderTimeOf(order);
  const minutesElapsed = startedAt ? (Date.now() - startedAt) / 60000 : 0;

  if (type === "pickup") {
    if (minutesElapsed < 2) return { label: steps[0], stepIndex: 0, steps: steps };
    if (minutesElapsed < 6) return { label: steps[1], stepIndex: 1, steps: steps };
    return { label: steps[2], stepIndex: 2, steps: steps };
  }

  if (minutesElapsed < 2) return { label: steps[0], stepIndex: 0, steps: steps };
  if (minutesElapsed < 6) return { label: steps[1], stepIndex: 1, steps: steps };
  if (minutesElapsed < 15) return { label: steps[2], stepIndex: 2, steps: steps };
  return { label: steps[3], stepIndex: 3, steps: steps };
}

function showMissing() {
  document.querySelector(".status").hidden = true;
  document.querySelector(".progress").hidden = true;
  document.getElementById("noOrderMessage").hidden = false;
}

function showOrder(order) {
  const number = orderNumberOf(order);
  document.getElementById("orderNumberDisplay").textContent = "Order #" + number;

  const status = getStatusForOrder(order);
  document.getElementById("order-status").textContent = status.label;

  const payLink = document.getElementById("trackPayLink");
  if (status.unpaid) {
    payLink.href = "payment.html?order=" + encodeURIComponent(number);
    payLink.hidden = false;
  }

  const stepElements = [
    document.getElementById("step1"),
    document.getElementById("step2"),
    document.getElementById("step3"),
    document.getElementById("step4")
  ];

  stepElements.forEach(function (stepEl, index) {
    if (index >= status.steps.length) {
      stepEl.hidden = true;
      return;
    }

    stepEl.hidden = false;
    stepEl.textContent = (index + 1) + ". " + status.steps[index];

    if (index <= status.stepIndex) {
      stepEl.classList.add("active");
    } else {
      stepEl.classList.remove("active");
    }
  });
}

if (document.getElementById("order-status")) {
  const username = localStorage.getItem("currentUser");

  if (!username) {
    window.location.href = "login.html";
  } else {
    const orders = readOrders();
    const requestedId = new URLSearchParams(window.location.search).get("order");
    const order = findOrder(orders, requestedId, username);

    if (order) {
      showOrder(order);
    } else {
      showMissing();
    }
  }
}