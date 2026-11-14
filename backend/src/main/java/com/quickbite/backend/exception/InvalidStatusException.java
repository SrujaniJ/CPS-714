package com.quickbite.backend.exception;

// Thrown when a status update is missing or names a status that doesn't exist. Mapped to 400.
public class InvalidStatusException extends RuntimeException {

    public InvalidStatusException(String message) {
        super(message);
    }
}
