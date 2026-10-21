
// QuickBite - Track Order Status

const statuses = [
    "Order Placed",
    "Preparing",
    "Out for Delivery",
    "Delivered"
];

let currentStatus = 0;

function updateOrderStatus() {

    document.getElementById("order-status").textContent =
        statuses[currentStatus];

    for (let i = 0; i < statuses.length; i++) {

        const step = document.getElementById(
            "step" + (i + 1)
        );

        if (i <= currentStatus) {
            step.classList.add("active");
        } else {
            step.classList.remove("active");
        }
    }

    const button = document.getElementById("next-status");

    if (currentStatus === statuses.length - 1) {
        button.disabled = true;
        button.textContent = "Order Delivered";
    }
}

document.getElementById("next-status")
    .addEventListener("click", function () {

        if (currentStatus < statuses.length - 1) {
            currentStatus++;
            updateOrderStatus();
        }

    });

updateOrderStatus();
