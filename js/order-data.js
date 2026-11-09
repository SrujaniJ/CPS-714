// ===== QuickBite shared order data (backend-backed) =====
// Talks to the Spring Boot API (backend/) instead of localStorage.
// Start the backend first: cd backend && mvn spring-boot:run

const API_BASE = "http://localhost:8080/api";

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
      items: details.items,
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
