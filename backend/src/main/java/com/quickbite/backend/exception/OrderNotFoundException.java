package com.quickbite.backend.exception;

// Thrown when no order exists with the given order number. Mapped to 404.
public class OrderNotFoundException extends RuntimeException {

    public OrderNotFoundException(String orderNumber) {
        super("Order " + orderNumber + " was not found.");
    }
}
