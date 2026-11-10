package com.quickbite.backend.service;

import com.quickbite.backend.dto.OrderStatus;
import com.quickbite.backend.model.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

// SB-06: time-based status, paid/unpaid handling, pickup vs delivery steps.
// The clock is frozen at NOW so every boundary can be checked exactly.
class OrderStatusCalculatorTest {

    private static final long NOW = 1_762_800_000_000L;
    private static final long MINUTE = 60_000L;

    private final OrderStatusCalculator calculator =
            new OrderStatusCalculator(Clock.fixed(Instant.ofEpochMilli(NOW), ZoneOffset.UTC));

    private Order paidOrder(String type, long paidMsAgo) {
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        order.setType(type);
        order.setCreatedAt(NOW - paidMsAgo - MINUTE);
        order.setPaid(true);
        order.setLast4("4242");
        order.setPaidAt(NOW - paidMsAgo);
        return order;
    }

    private Order unpaidOrder(String type, long createdMsAgo) {
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        order.setType(type);
        order.setCreatedAt(NOW - createdMsAgo);
        order.setPaid(false);
        return order;
    }

    // ----- Unpaid -----

    @Test
    void unpaidDeliveryOrder_staysOnFirstStepWithAwaitingPayment() {
        OrderStatus status = calculator.calculate(unpaidOrder("delivery", 60 * MINUTE));

        assertEquals("Awaiting payment", status.getLabel());
        assertEquals(0, status.getStepIndex());
        assertTrue(status.isUnpaid());
        assertEquals(OrderStatusCalculator.DELIVERY_STEPS, status.getSteps());
    }

    @Test
    void unpaidPickupOrder_staysOnFirstStepWithPickupSteps() {
        OrderStatus status = calculator.calculate(unpaidOrder("pickup", 60 * MINUTE));

        assertEquals("Awaiting payment", status.getLabel());
        assertEquals(0, status.getStepIndex());
        assertTrue(status.isUnpaid());
        assertEquals(OrderStatusCalculator.PICKUP_STEPS, status.getSteps());
    }

    // ----- Paid: timeline and boundaries -----

    @ParameterizedTest(name = "pickup paid {0} ms ago -> step {1} ({2})")
    @CsvSource({
            "0,       0, Order Placed",
            "119999,  0, Order Placed",
            "120000,  1, Preparing",
            "359999,  1, Preparing",
            "360000,  2, Ready for Pickup",
            "3600000, 2, Ready for Pickup"
    })
    void paidPickupOrder_followsPickupTimeline(long paidMsAgo, int expectedStep, String expectedLabel) {
        OrderStatus status = calculator.calculate(paidOrder("pickup", paidMsAgo));

        assertEquals(expectedStep, status.getStepIndex());
        assertEquals(expectedLabel, status.getLabel());
        assertFalse(status.isUnpaid());
        assertEquals(3, status.getSteps().size());
    }

    @ParameterizedTest(name = "delivery paid {0} ms ago -> step {1} ({2})")
    @CsvSource({
            "0,       0, Order Placed",
            "119999,  0, Order Placed",
            "120000,  1, Preparing",
            "359999,  1, Preparing",
            "360000,  2, Out for Delivery",
            "899999,  2, Out for Delivery",
            "900000,  3, Delivered",
            "3600000, 3, Delivered"
    })
    void paidDeliveryOrder_followsDeliveryTimeline(long paidMsAgo, int expectedStep, String expectedLabel) {
        OrderStatus status = calculator.calculate(paidOrder("delivery", paidMsAgo));

        assertEquals(expectedStep, status.getStepIndex());
        assertEquals(expectedLabel, status.getLabel());
        assertFalse(status.isUnpaid());
        assertEquals(4, status.getSteps().size());
    }

    // ----- Where the timeline starts -----

    @Test
    void timelineStartsAtPaidAtNotCreatedAt() {
        // Placed an hour ago but only just paid: should be at the start, not Delivered.
        Order order = paidOrder("delivery", 0);
        order.setCreatedAt(NOW - 60 * MINUTE);

        OrderStatus status = calculator.calculate(order);

        assertEquals(0, status.getStepIndex());
        assertEquals("Order Placed", status.getLabel());
    }

    @Test
    void paidOrderWithoutPaidAt_fallsBackToCreatedAt() {
        Order order = paidOrder("delivery", 0);
        order.setPaidAt(null);
        order.setCreatedAt(NOW - 7 * MINUTE);

        OrderStatus status = calculator.calculate(order);

        assertEquals(2, status.getStepIndex());
        assertEquals("Out for Delivery", status.getLabel());
    }

    @Test
    void paidAtInTheFuture_staysOnFirstStep() {
        Order order = paidOrder("delivery", 0);
        order.setPaidAt(NOW + 10 * MINUTE);

        OrderStatus status = calculator.calculate(order);

        assertEquals(0, status.getStepIndex());
    }

    // ----- Order type handling (matches the old frontend rules) -----

    @Test
    void typeIsCaseInsensitive() {
        OrderStatus status = calculator.calculate(paidOrder("Pickup", 10 * MINUTE));

        assertEquals("Ready for Pickup", status.getLabel());
        assertEquals(3, status.getSteps().size());
    }

    @Test
    void missingTypeIsTreatedAsDelivery() {
        OrderStatus status = calculator.calculate(paidOrder(null, 20 * MINUTE));

        assertEquals("Delivered", status.getLabel());
        assertEquals(List.of("Order Placed", "Preparing", "Out for Delivery", "Delivered"), status.getSteps());
    }
}
