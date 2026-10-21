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