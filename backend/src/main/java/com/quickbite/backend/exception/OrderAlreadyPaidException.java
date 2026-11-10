package com.quickbite.backend.exception;

// Thrown when a paid order is paid again (e.g. double submit). Mapped to 409.
public class OrderAlreadyPaidException extends RuntimeException {

    public OrderAlreadyPaidException(String orderNumber) {
        super("Order " + orderNumber + " has already been paid.");
    }
}
