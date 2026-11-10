package com.quickbite.backend.exception;

// Thrown when a payment request is malformed or carries card data the API
// must never receive (full card number, CVV). Mapped to 400.
public class InvalidPaymentException extends RuntimeException {

    public InvalidPaymentException(String message) {
        super(message);
    }
}
