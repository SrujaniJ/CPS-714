package com.quickbite.backend.service;

import com.quickbite.backend.dto.OrderStatus;
import com.quickbite.backend.model.Order;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.util.List;

// Server-side version of getStatusForOrder() from js/track-order.js.
// There is no real restaurant, so status is simulated from elapsed time:
//   pickup:   Order Placed (<2 min) -> Preparing (<6 min) -> Ready for Pickup
//   delivery: Order Placed (<2 min) -> Preparing (<6 min) -> Out for Delivery (<15 min) -> Delivered
// The clock starts when the order is paid. Unpaid orders stay on step 1.
@Component
public class OrderStatusCalculator {

    static final List<String> PICKUP_STEPS =
            List.of("Order Placed", "Preparing", "Ready for Pickup");
    static final List<String> DELIVERY_STEPS =
            List.of("Order Placed", "Preparing", "Out for Delivery", "Delivered");

    static final String AWAITING_PAYMENT = "Awaiting payment";

    private static final long MINUTE_MS = 60_000L;
    private static final long PREPARING_AT = 2 * MINUTE_MS;
    private static final long THIRD_STEP_AT = 6 * MINUTE_MS;
    private static final long DELIVERED_AT = 15 * MINUTE_MS;

    private final Clock clock;

    public OrderStatusCalculator(Clock clock) {
        this.clock = clock;
    }

    public OrderStatus calculate(Order order) {
        boolean pickup = isPickup(order);
        List<String> steps = pickup ? PICKUP_STEPS : DELIVERY_STEPS;

        // Not paid yet: the restaurant hasn't started.
        if (!order.isPaid()) {
            return new OrderStatus(AWAITING_PAYMENT, 0, steps, true);
        }

        long elapsed = elapsedSinceStart(order);
        int stepIndex;
        if (elapsed < PREPARING_AT) {
            stepIndex = 0;
        } else if (elapsed < THIRD_STEP_AT) {
            stepIndex = 1;
        } else if (pickup || elapsed < DELIVERED_AT) {
            stepIndex = 2;
        } else {
            stepIndex = 3;
        }

        return new OrderStatus(steps.get(stepIndex), stepIndex, steps, false);
    }

    // Same rule as the frontend: anything containing "pick" is pickup, everything else is delivery.
    // Also used by OrderService for staff status updates.
    static boolean isPickup(Order order) {
        return order.getType() != null && order.getType().toLowerCase().contains("pick");
    }

    // Timeline starts at paidAt, falling back to createdAt. A start time in the
    // future (clock skew) counts as 0 so the order never skips ahead.
    private long elapsedSinceStart(Order order) {
        Long startedAt = order.getPaidAt() != null ? order.getPaidAt() : order.getCreatedAt();
        if (startedAt == null) {
            return 0;
        }
        return Math.max(0, clock.millis() - startedAt);
    }
}
