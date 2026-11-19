// ===== QuickBite Track Order (SB-07: backend) =====
// Opened as track-order.html?order=<order number>, or without ?order= to show
// the current user's most recent order.
// Status is calculated by the backend (GET /api/orders/{number}, SB-06), so this
// page only draws it. Needs js/order-data.js loaded first (getOrder, latestOrderNumber).

// Status changes when restaurant staff update the order (S4-02); refresh it while
// the page is open so the customer sees each step without reloading.
const REFRESH_MS = 10000;

function showMissing(message) {
  const loading = document.getElementById("trackLoading");
  if (loading) loading.hidden = true;
  document.querySelector(".status").hidden = true;
  document.querySelector(".progress").hidden = true;
  document.getElementById("orderNumberDisplay").hidden = true;
  const missing = document.getElementById("noOrderMessage");
  if (message) missing.textContent = message;
  missing.hidden = false;
}

function showOrder(order, status) {
  const loading = document.getElementById("trackLoading");
  if (loading) loading.hidden = true;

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

  // Rejected by the restaurant (S4-05): explain it and hide the progress steps.
  const rejected = Boolean(status.rejected);
  document.querySelector(".status").classList.toggle("rejected", rejected);
  document.getElementById("rejectedNote").hidden = !rejected;
  document.querySelector(".progress").hidden = rejected;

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
      const loading = document.getElementById("trackLoading");
      if (loading) loading.hidden = false;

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
      // Stops once the order reaches its final step or is rejected.
      const timer = setInterval(async function () {
        try {
          const latest = await getOrder(number);
          if (!latest) return;
          showOrder(latest.order, latest.status);
          const finished = !latest.status.unpaid && latest.status.stepIndex === latest.status.steps.length - 1;
          if (finished || latest.status.rejected) {
            clearInterval(timer);
          }
        } catch (error) {
          // backend briefly unreachable; try again next tick
        }
      }, REFRESH_MS);
    })();
  }
}
