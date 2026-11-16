package com.quickbite.backend.service;

import com.quickbite.backend.dto.OrderStatus;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.model.StaffStatus;
import org.springframework.stereotype.Component;

import java.util.List;

// Tracking status shown to the customer (track order, confirmation).
// Since S4-02 it comes from the status restaurant staff set (S4-01), not from
// elapsed time: a paid order stays on "Order Placed" until staff move it.
//
//   staffStatus        step  delivery label        pickup label
//   (none)             0     Order Placed          Order Placed
//   ACCEPTED           0     Order Accepted        Order Accepted
//   PREPARING          1     Preparing             Preparing
//   OUT_FOR_DELIVERY   2     Out for Delivery      -
//   READY_FOR_PICKUP   2     -                     Ready for Pickup
//   DELIVERED          3     Delivered             -
//   PICKED_UP          3     -                     Picked Up
//   REJECTED           0     Rejected by the restaurant (rejected: true)
//
// Unpaid orders stay on step 0 as "Awaiting payment" whatever staff status they have.
@Component
public class OrderStatusCalculator {

    static final List<String> PICKUP_STEPS =
            List.of("Order Placed", "Preparing", "Ready for Pickup", "Picked Up");
    static final List<String> DELIVERY_STEPS =
            List.of("Order Placed", "Preparing", "Out for Delivery", "Delivered");

    static final String AWAITING_PAYMENT = "Awaiting payment";
    static final String ACCEPTED_LABEL = "Order Accepted";
    static final String REJECTED_LABEL = "Rejected by the restaurant";

    public OrderStatus calculate(Order order) {
        List<String> steps = isPickup(order) ? PICKUP_STEPS : DELIVERY_STEPS;

        // Not paid yet: the restaurant hasn't started.
        if (!order.isPaid()) {
            return new OrderStatus(AWAITING_PAYMENT, 0, steps, true, false);
        }

        StaffStatus staffStatus = order.getStaffStatus();
        if (staffStatus == null) {
            return new OrderStatus(steps.get(0), 0, steps, false, false);
        }

        switch (staffStatus) {
            case REJECTED:
                return new OrderStatus(REJECTED_LABEL, 0, steps, false, true);
            case ACCEPTED:
                return new OrderStatus(ACCEPTED_LABEL, 0, steps, false, false);
            case PREPARING:
                return onStep(steps, 1);
            case OUT_FOR_DELIVERY:
            case READY_FOR_PICKUP:
                return onStep(steps, 2);
            case DELIVERED:
            case PICKED_UP:
                return onStep(steps, 3);
            default:
                return onStep(steps, 0);
        }
    }

    private OrderStatus onStep(List<String> steps, int stepIndex) {
        return new OrderStatus(steps.get(stepIndex), stepIndex, steps, false, false);
    }

    // Same rule as the frontend: anything containing "pick" is pickup, everything else is delivery.
    // Also used by OrderService for staff status updates.
    static boolean isPickup(Order order) {
        return order.getType() != null && order.getType().toLowerCase().contains("pick");
    }
}
