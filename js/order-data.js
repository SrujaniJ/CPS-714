// ===== QuickBite shared order data (backend-backed) =====
// Talks to the Spring Boot API (backend/) instead of localStorage.
// Start the backend first: cd backend && mvn spring-boot:run

const API_BASE = "http://localhost:8080/api";

// Order endpoints:
//   GET  /orders?username=        user's orders, newest first   -> readSavedOrders()
//   POST /orders                  create order                  -> createOrder()
//   GET  /orders/{number}         order + tracking status       -> getOrder()
//   POST /orders/{number}/pay     mark paid, body { last4 }     -> payOrder()
//   GET  /orders/queue            staff queue, oldest first     -> getStaffQueue()
//   PATCH /orders/{number}/status staff status, body { status } -> updateStaffStatus()

// Fetches the logged-in user's orders from the backend, newest first
// (the backend already filters and sorts - see OrderService.getOrdersForUser).
async function readSavedOrders() {
  const username = localStorage.getItem("currentUser");
  if (!username) return [];

  const response = await fetch(API_BASE + "/orders?username=" + encodeURIComponent(username));
  if (!response.ok) return [];
  return response.json();
}

// Creates a new order on the backend for the logged-in user.
// The backend generates the order number and sets the starting payment state.
async function createOrder(details) {
  const response = await fetch(API_BASE + "/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: localStorage.getItem("currentUser"),
      // The API's item field is menuItemId; the cart calls it id.
      items: details.items.map(function (item) {
        return { menuItemId: item.id, name: item.name, price: item.price, quantity: item.quantity };
      }),
      total: details.total,
      type: details.type,
      address: details.address
    })
  });

  if (!response.ok) {
    throw new Error("Could not create order.");
  }

  return response.json();
}

// Fetches one order and its current tracking status (SB-06):
//   { order: {...}, status: { label, stepIndex, steps, unpaid } }
// Returns null if no order has that number. Throws if the backend can't be reached.
async function getOrder(orderNumber) {
  const response = await fetch(API_BASE + "/orders/" + encodeURIComponent(orderNumber));
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error("Could not load order.");
  }
  return response.json();
}

// Number of the logged-in user's newest order, or null if they have none.
// Used when a page is opened without ?order=.
async function latestOrderNumber() {
  const orders = await readSavedOrders();
  return orders.length > 0 ? orders[0].orderNumber : null;
}

// Marks an order as paid (SB-05). Only the last 4 digits are sent; the full card
// number and CVV never leave the browser, and the backend rejects them anyway.
// Returns the updated order. Throws an Error with the server's message on failure;
// error.status is 409 when the order was already paid.
async function payOrder(orderNumber, last4) {
  const response = await fetch(API_BASE + "/orders/" + encodeURIComponent(orderNumber) + "/pay", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ last4: last4 })
  });

  if (!response.ok) {
    let message = "Payment failed. Please try again.";
    try {
      const body = await response.json();
      if (body && body.error) message = body.error;
    } catch (error) {
      // no JSON body; keep the default message
    }
    const failure = new Error(message);
    failure.status = response.status;
    throw failure;
  }

  return response.json();
}

// Staff order queue (S4-03/S4-04): paid orders that are not rejected or
// finished, oldest first. Throws if the backend can't be reached.
async function getStaffQueue() {
  const response = await fetch(API_BASE + "/orders/queue");
  if (!response.ok) {
    throw new Error("Could not load the order queue.");
  }
  return response.json();
}

// Moves an order to its next staff status (S4-01/S4-05), e.g. "PREPARING".
// Returns the updated order. Throws an Error with the server's message on failure;
// error.status is 409 when the step isn't allowed (for example another staff
// window already moved the order) and 404 when the order doesn't exist.
async function updateStaffStatus(orderNumber, status) {
  const response = await fetch(API_BASE + "/orders/" + encodeURIComponent(orderNumber) + "/status", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: status })
  });

  if (!response.ok) {
    let message = "Could not update the order. Please try again.";
    try {
      const body = await response.json();
      if (body && body.error) message = body.error;
    } catch (error) {
      // no JSON body; keep the default message
    }
    const failure = new Error(message);
    failure.status = response.status;
    throw failure;
  }

  return response.json();
}
