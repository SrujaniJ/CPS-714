// ===== QuickBite Track Order (SB-07: backend) =====
// Opened as track-order.html?order=<order number>, or without ?order= to show
// the current user's most recent order.
// Status is calculated by the backend (GET /api/orders/{number}, SB-06), so this
// page only draws it. Needs js/order-data.js loaded first (getOrder, latestOrderNumber).

// Status moves forward over time on the server; refresh it while the page is open.
const REFRESH_MS = 30000;

function showMissing(message) {
  document.querySelector(".status").hidden = true;
  document.querySelector(".progress").hidden = true;
  document.getElementById("orderNumberDisplay").hidden = true;
  const missing = document.getElementById("noOrderMessage");
  if (message) missing.textContent = message;
  missing.hidden = false;
}

function showOrder(order, status) {
  const number = order.orderNumber;
  document.getElementById("orderNumberDisplay").textContent = "Order #" + number;
  document.getElementById("order-status").textContent = status.label;

  const payLink = document.getElementById("trackPayLink");
  if (status.unpaid) {
    payLink.href = "payment.html?order=" + encodeURIComponent(number);
    payLink.hidden = false;
  } else {
    payLink.hidden = true;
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
    (async function () {
      let number;
      let result;

      try {
        const requested = new URLSearchParams(window.location.search).get("order");
        number = requested || await latestOrderNumber();
        result = number ? await getOrder(number) : null;
      } catch (error) {
        showMissing("Could not load your order. Is the backend running?");
        return;
      }

      // Unknown order or someone else's order: treat both as not found.
      if (!result || result.order.username !== username) {
        showMissing();
        return;
      }

      showOrder(result.order, result.status);

      // Keep the status current. A failed refresh keeps the last status shown.
      // Stops once the order reaches its final step.
      const timer = setInterval(async function () {
        try {
          const latest = await getOrder(number);
          if (!latest) return;
          showOrder(latest.order, latest.status);
          if (!latest.status.unpaid && latest.status.stepIndex === latest.status.steps.length - 1) {
            clearInterval(timer);
          }
        } catch (error) {
          // backend briefly unreachable; try again next tick
        }
      }, REFRESH_MS);
    })();
  }
}
