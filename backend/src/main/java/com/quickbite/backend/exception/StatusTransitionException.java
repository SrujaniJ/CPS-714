package com.quickbite.backend.exception;

// Thrown when a valid status can't be applied to the order as it is now:
// the order is unpaid, the step is skipped or goes backwards, the status is for
// the other order type, or the order is already finished or rejected. Mapped to 409.
public class StatusTransitionException extends RuntimeException {

    public StatusTransitionException(String message) {
        super(message);
    }
}
