// ===== QuickBite toast notifications (SUI-04) =====
// Small pop-up messages in the corner of the page, used instead of alert()
// for things like "Profile updated" or "Added to cart, but X is no longer
// on the menu". Call showToast("message") or showToast("message", "error").

function ensureToastContainer() {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  return container;
}

function showToast(message, type) {
  const container = ensureToastContainer();
  const toast = document.createElement("div");
  toast.className = "toast" + (type ? " toast-" + type : "");
  toast.textContent = message;
  container.appendChild(toast);

  // Added after the browser paints the toast, so the transition animates in.
  requestAnimationFrame(function () {
    toast.classList.add("toast-visible");
  });

  setTimeout(function () {
    toast.classList.remove("toast-visible");
    setTimeout(function () {
      toast.remove();
    }, 250);
  }, 3500);
}
