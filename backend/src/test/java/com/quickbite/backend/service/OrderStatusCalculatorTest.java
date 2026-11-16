package com.quickbite.backend.service;

import com.quickbite.backend.dto.OrderStatus;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.model.StaffStatus;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

// S4-02 (replaces the SB-06 time-based tests): the customer's tracking status
// follows the status restaurant staff set; paid/unpaid handling and pickup vs
// delivery steps are unchanged from SB-06.
class OrderStatusCalculatorTest {

    private static final long MINUTE = 60_000L;

    private final OrderStatusCalculator calculator = new OrderStatusCalculator();

    private Order paidOrder(String type, StaffStatus staffStatus) {
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        order.setType(type);
        order.setCreatedAt(System.currentTimeMillis() - 60 * MINUTE);
        order.setPaid(true);
        order.setLast4("4242");
        order.setPaidAt(System.currentTimeMillis() - 59 * MINUTE);
        order.setStaffStatus(staffStatus);
        return order;
    }

    private Order unpaidOrder(String type) {
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        order.setType(type);
        order.setCreatedAt(System.currentTimeMillis() - 60 * MINUTE);
        order.setPaid(false);
        return order;
    }

    // ----- Unpaid -----

    @Test
    void unpaidDeliveryOrder_staysOnFirstStepWithAwaitingPayment() {
        OrderStatus status = calculator.calculate(unpaidOrder("delivery"));

        assertEquals("Awaiting payment", status.getLabel());
        assertEquals(0, status.getStepIndex());
        assertTrue(status.isUnpaid());
        assertFalse(status.isRejected());
        assertEquals(OrderStatusCalculator.DELIVERY_STEPS, status.getSteps());
    }

    @Test
    void unpaidPickupOrder_staysOnFirstStepWithPickupSteps() {
        OrderStatus status = calculator.calculate(unpaidOrder("pickup"));

        assertEquals("Awaiting payment", status.getLabel());
        assertEquals(0, status.getStepIndex());
        assertTrue(status.isUnpaid());
        assertEquals(OrderStatusCalculator.PICKUP_STEPS, status.getSteps());
    }

    @Test
    void unpaidOrder_ignoresAnyStaffStatus() {
        Order order = unpaidOrder("delivery");
        order.setStaffStatus(StaffStatus.PREPARING);

        OrderStatus status = calculator.calculate(order);

        assertEquals("Awaiting payment", status.getLabel());
        assertTrue(status.isUnpaid());
    }

    // ----- Paid, not yet seen by staff -----

    @Test
    void paidOrderWithNoStaffStatus_staysOnOrderPlacedHowEverLongAgoItWasPaid() {
        OrderStatus status = calculator.calculate(paidOrder("delivery", null));

        assertEquals("Order Placed", status.getLabel());
        assertEquals(0, status.getStepIndex());
        assertFalse(status.isUnpaid());
        assertFalse(status.isRejected());
    }

    // ----- Paid, staff status set -----

    @ParameterizedTest(name = "delivery {0} -> step {1} ({2})")
    @CsvSource({
            "ACCEPTED,         0, Order Accepted",
            "PREPARING,        1, Preparing",
            "OUT_FOR_DELIVERY, 2, Out for Delivery",
            "DELIVERED,        3, Delivered"
    })
    void deliveryOrder_followsStaffStatus(StaffStatus staffStatus, int expectedStep, String expectedLabel) {
        OrderStatus status = calculator.calculate(paidOrder("delivery", staffStatus));

        assertEquals(expectedStep, status.getStepIndex());
        assertEquals(expectedLabel, status.getLabel());
        assertFalse(status.isUnpaid());
        assertFalse(status.isRejected());
        assertEquals(OrderStatusCalculator.DELIVERY_STEPS, status.getSteps());
    }

    @ParameterizedTest(name = "pickup {0} -> step {1} ({2})")
    @CsvSource({
            "ACCEPTED,         0, Order Accepted",
            "PREPARING,        1, Preparing",
            "READY_FOR_PICKUP, 2, Ready for Pickup",
            "PICKED_UP,        3, Picked Up"
    })
    void pickupOrder_followsStaffStatus(StaffStatus staffStatus, int expectedStep, String expectedLabel) {
        OrderStatus status = calculator.calculate(paidOrder("pickup", staffStatus));

        assertEquals(expectedStep, status.getStepIndex());
        assertEquals(expectedLabel, status.getLabel());
        assertFalse(status.isUnpaid());
        assertFalse(status.isRejected());
        assertEquals(OrderStatusCalculator.PICKUP_STEPS, status.getSteps());
    }

    @Test
    void finishedOrders_areOnTheLastStep() {
        OrderStatus delivered = calculator.calculate(paidOrder("delivery", StaffStatus.DELIVERED));
        OrderStatus pickedUp = calculator.calculate(paidOrder("pickup", StaffStatus.PICKED_UP));

        assertEquals(delivered.getSteps().size() - 1, delivered.getStepIndex());
        assertEquals(pickedUp.getSteps().size() - 1, pickedUp.getStepIndex());
    }

    @Test
    void rejectedOrder_isFlaggedAndStaysOnFirstStep() {
        OrderStatus status = calculator.calculate(paidOrder("delivery", StaffStatus.REJECTED));

        assertEquals("Rejected by the restaurant", status.getLabel());
        assertEquals(0, status.getStepIndex());
        assertTrue(status.isRejected());
        assertFalse(status.isUnpaid());
    }

    // ----- Order type handling (matches the old frontend rules) -----

    @Test
    void typeIsCaseInsensitive() {
        OrderStatus status = calculator.calculate(paidOrder("Pickup", StaffStatus.READY_FOR_PICKUP));

        assertEquals("Ready for Pickup", status.getLabel());
        assertEquals(OrderStatusCalculator.PICKUP_STEPS, status.getSteps());
    }

    @Test
    void missingTypeIsTreatedAsDelivery() {
        OrderStatus status = calculator.calculate(paidOrder(null, StaffStatus.DELIVERED));

        assertEquals("Delivered", status.getLabel());
        assertEquals(List.of("Order Placed", "Preparing", "Out for Delivery", "Delivered"), status.getSteps());
    }
}
