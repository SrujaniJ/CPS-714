// ===== QuickBite Payment (S3-01 form, S3-02 validation) =====
// Opened as payment.html?order=<order number>. Shows the order total and checks
// the card details format only. Card number and CVV are never saved.
// Needs js/order-data.js loaded first (readSavedOrders).

(function () {
    const form = document.getElementById("payment-form");
    if (!form) return;

    if (!localStorage.getItem("currentUser")) {
        window.location.href = "login.html";
        return;
    }

    // ----- Order being paid for -----
    const orderNumber = new URLSearchParams(window.location.search).get("order");
    const order = readSavedOrders().find((saved) => saved.orderNumber === orderNumber);

    if (!order) {
        document.getElementById("payment-missing").hidden = false;
        form.hidden = true;
        return;
    }

    // Already paid (e.g. back button after paying): go straight to confirmation.
    const confirmationUrl = "confirmation.html?order=" + encodeURIComponent(order.orderNumber);
    if (order.paid) {
        window.location.replace(confirmationUrl);
        return;
    }

    document.getElementById("payment-order").hidden = false;
    document.getElementById("payment-order-number").textContent = order.orderNumber;
    document.getElementById("payment-total").textContent = "$" + Number(order.total).toFixed(2);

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

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const success = document.getElementById("success-message");
        success.textContent = "";

        // Check every field so all errors show at once.
        const results = Object.keys(fields).map(checkField);
        if (results.includes(false)) return;

        const cardNumber = document.getElementById("card-number").value.replace(/\s/g, "");
        const last4 = cardNumber.slice(-4);

        const orders = readSavedOrders();
        const target = orders.find((saved) => saved.orderNumber === order.orderNumber);

        if (target) {
            target.paid = true;
            target.last4 = last4;
            target.paidAt = Date.now();
            saveOrders(orders);
        }

        success.textContent = "Payment successful! Order " + order.orderNumber + " is now paid.";
        window.location.replace(confirmationUrl);
    });
})();
