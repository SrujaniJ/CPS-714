// ===== QuickBite shared order data =====
// One place that defines what an order looks like and how it is saved.
// See DATA.md for every localStorage key the app uses.

const ORDER_STORAGE_KEY = "quickbiteOrders";

function readSavedOrders() {
  try {
    const stored = JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders));
}

// Readable order number, e.g. QB-482913, not used by any saved order.
function newOrderNumber(orders) {
  const used = orders.map((order) => order.orderNumber);
  let number;
  do {
    number = "QB-" + Math.floor(100000 + Math.random() * 900000);
  } while (used.indexOf(number) !== -1);
  return number;
}

// Builds a new order for the logged-in user, saves it, and returns it.
// Payment fields start empty; the payment step fills them in.
function createOrder(details) {
  const orders = readSavedOrders();
  const now = Date.now();

  const order = {
    orderNumber: newOrderNumber(orders),
    username: localStorage.getItem("currentUser"),
    items: details.items,
    total: details.total,
    type: details.type,
    address: details.type === "delivery" ? details.address : "",
    createdAt: now,
    paid: false,
    last4: null,
    paidAt: null
  };

  orders.push(order);
  saveOrders(orders);
  return order;
}
