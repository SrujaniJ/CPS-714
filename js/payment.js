
const form = document.getElementById("payment-form");

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("card-name").value.trim();
    const card = document.getElementById("card-number").value.replace(/\s/g, "");
    const expiry = document.getElementById("expiry").value.trim();
    const cvv = document.getElementById("cvv").value.trim();

    const error = document.getElementById("error-message");
    const success = document.getElementById("success-message");

    error.textContent = "";
    success.textContent = "";

    if (name === "") {
        error.textContent = "Please enter your name.";
        return;
    }

    if (!/^\d{13,19}$/.test(card)) {
        error.textContent = "Invalid card number.";
        return;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
        error.textContent = "Invalid expiry date.";
        return;
    }

    const [month, year] = expiry.split("/").map(Number);
    const today = new Date();
    const currentYear = today.getFullYear() % 100;
    const currentMonth = today.getMonth() + 1;

    if (year < currentYear ||
        (year === currentYear && month < currentMonth)) {
        error.textContent = "Card has expired.";
        return;
    }

    if (!/^\d{3,4}$/.test(cvv)) {
        error.textContent = "Invalid CVV.";
        return;
    }

    success.textContent =
        "Payment details validated successful!";
});
