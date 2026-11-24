// ===== QuickBite Order History (S3-08) and Reorder (S3-09) =====
// Lists the logged-in user's past orders on the profile page, newest first.
// Needs js/menu-data.js, js/cart.js and js/order-data.js loaded first.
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

function historyLink(text, href) {
  const link = document.createElement("a");
  link.className = "btn-outline";
  link.textContent = text;
  link.href = href;
  return link;
}

// ----- Reorder (S3-09) -----
// Adds a past order's items to the current cart, using today's menu and prices.
// Items no longer on the menu or sold out (S4-10) are skipped. Returns the names that were skipped.
function reorder(order) {
  const skipped = [];

  (order.items || []).forEach(function (item) {
    const menuId = item.menuItemId != null ? item.menuItemId : item.id;
    const menuItem = menuItems.find((m) => m.id === menuId) ||
      menuItems.find((m) => m.name === item.name);

    if (!isAvailable(menuItem)) {
      skipped.push(item.name);
      return;
    }

    const quantity = Number(item.quantity || 1);
    for (let i = 0; i < quantity; i++) {
      if (!addItemToCart(menuItem)) {
        skipped.push(item.name);
        break;
      }
    }
  });

  return skipped;
}

function reorderButton(order, card) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn-primary history-reorder";
  button.textContent = "Reorder";

  button.addEventListener("click", function () {
    const skipped = reorder(order);
    const added = (order.items || []).length - skipped.length;

    if (added === 0) {
      const note = card.querySelector(".history-note") || document.createElement("p");
      note.className = "history-note";
      note.textContent = "None of these items can be ordered right now: they're sold out or no longer on the menu.";
      card.appendChild(note);
      return;
    }

    if (skipped.length > 0) {
      showToast("Added to cart. Sold out or no longer on the menu: " + skipped.join(", ") + ".", "error");
    } else {
      showToast("Added to cart.", "success");
    }
    // Let the toast appear before leaving the page.
    setTimeout(function () {
      window.location.href = "cart.html";
    }, 900);
  });

  return button;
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
  if (!order.paid) {
    actions.appendChild(historyLink("Pay now", "payment.html?order=" + id));
  }
  actions.appendChild(reorderButton(order, card));

  card.appendChild(top);
  card.appendChild(meta);
  card.appendChild(items);
  card.appendChild(actions);
  return card;
}

if (historyList) {
  const username = localStorage.getItem("currentUser");

  if (username) {
    (async function () {
      const loading = document.createElement("p");
      loading.className = "loading-message";
      loading.innerHTML = '<span class="spinner" aria-hidden="true"></span>Loading your orders...';
      historyList.appendChild(loading);

      let orders = [];

      try {
        orders = await readSavedOrders();
      } catch (error) {
        loading.remove();
        const failed = document.createElement("p");
        failed.className = "empty-message";
        failed.textContent = "Could not load order history. Is the backend running?";
        historyList.appendChild(failed);
        return;
      }

      loading.remove();

      if (orders.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "You haven't placed any orders yet.";
        historyList.appendChild(empty);
      } else {
        orders.forEach((order) => historyList.appendChild(renderOrderCard(order)));
      }
    })();
  }
}
