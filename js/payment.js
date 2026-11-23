// ===== QuickBite Payment (S3-01 form, S3-02 validation, SB-07 backend) =====
// Opened as payment.html?order=<order number>. Shows the order total, checks the
// card details format, then calls POST /api/orders/{number}/pay with the last 4
// digits only. The full card number and CVV never leave the browser.
// Needs js/order-data.js loaded first (getOrder, payOrder).

(async function () {
    const form = document.getElementById("payment-form");
    if (!form) return;

    const username = localStorage.getItem("currentUser");
    if (!username) {
        window.location.href = "login.html";
        return;
    }

    const submitButton = form.querySelector("button[type='submit']");
    const missing = document.getElementById("payment-missing");
    const loading = document.getElementById("payment-loading");

    function showMissing(message) {
        if (loading) loading.hidden = true;
        if (message) missing.textContent = message;
        missing.hidden = false;
        form.hidden = true;
    }

    // ----- Order being paid for -----
    // The button stays disabled until the order has loaded, so the form can't be
    // submitted for an order we haven't checked yet.
    submitButton.disabled = true;
    form.hidden = true;

    const orderNumber = new URLSearchParams(window.location.search).get("order");
    if (!orderNumber) {
        showMissing();
        return;
    }

    let order;
    try {
        const result = await getOrder(orderNumber);
        order = result ? result.order : null;
    } catch (error) {
        showMissing("Could not load this order. Is the backend running?");
        return;
    }

    // Unknown order, or someone else's order: treat both as not found.
    if (!order || order.username !== username) {
        showMissing();
        return;
    }

    // Already paid (e.g. back button after paying): go straight to confirmation.
    const confirmationUrl = "confirmation.html?order=" + encodeURIComponent(order.orderNumber);
    if (order.paid) {
        window.location.replace(confirmationUrl);
        return;
    }

    if (loading) loading.hidden = true;
    form.hidden = false;
    document.getElementById("payment-order").hidden = false;
    document.getElementById("payment-order-number").textContent = order.orderNumber;
    document.getElementById("payment-total").textContent = "$" + Number(order.total).toFixed(2);
    submitButton.disabled = false;

    // ----- Validation (format only) -----
    const fields = {
        "card-name": function (value) {
            return value === "" ? "Please enter the cardholder name." : "";
        },
        "card-number": function (value) {
            return /^\d{16}$/.test(value.replace(/\s/g, "")) ? "" : "Card number must be 16 digits.";
        },
        "expiry": function (value) {
            if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) {
                return "Enter the expiry as MM/YY.";
            }
            const [month, year] = value.split("/").map(Number);
            const today = new Date();
            const currentYear = today.getFullYear() % 100;
            const currentMonth = today.getMonth() + 1;
            if (year < currentYear || (year === currentYear && month < currentMonth)) {
                return "This card has expired.";
            }
            return "";
        },
        "cvv": function (value) {
            return /^\d{3}$/.test(value) ? "" : "CVV must be 3 digits.";
        }
    };

    // Shows or clears the error under one field. Returns true if the field is valid.
    function checkField(id) {
        const input = document.getElementById(id);
        const message = fields[id](input.value.trim());
        document.getElementById(id + "-error").textContent = message;
        input.classList.toggle("invalid", message !== "");
        return message === "";
    }

    // Clear a field's error as soon as it is fixed.
    Object.keys(fields).forEach(function (id) {
        document.getElementById(id).addEventListener("input", function () {
            if (this.classList.contains("invalid")) checkField(id);
        });
    });

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const status = document.getElementById("success-message");
        status.textContent = "";
        status.classList.remove("error");

        // Check every field so all errors show at once.
        const results = Object.keys(fields).map(checkField);
        if (results.includes(false)) return;

        // Only the last 4 digits are sent to the backend.
        const cardNumber = document.getElementById("card-number").value.replace(/\s/g, "");
        const last4 = cardNumber.slice(-4);

        // Prevent a double submit while the request is in flight.
        submitButton.disabled = true;
        submitButton.innerHTML = '<span class="spinner" aria-hidden="true"></span>Processing...';

        try {
            await payOrder(order.orderNumber, last4);
        } catch (error) {
            // Paid in another tab or by a double click: it's paid, so carry on.
            if (error.status === 409) {
                window.location.replace(confirmationUrl);
                return;
            }
            status.textContent = error.status
                ? error.message
                : "Could not reach the server. Is the backend running?";
            status.classList.add("error");
            submitButton.disabled = false;
            submitButton.textContent = "Pay Now";
            return;
        }

        // Clear card fields before leaving the page.
        ["card-number", "cvv", "expiry"].forEach(function (id) {
            document.getElementById(id).value = "";
        });

        status.textContent = "Payment successful! Order " + order.orderNumber + " is now paid.";
        window.location.replace(confirmationUrl);
    });
})();
