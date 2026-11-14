package com.quickbite.backend.service;

import com.quickbite.backend.dto.StatusUpdateRequest;
import com.quickbite.backend.exception.InvalidStatusException;
import com.quickbite.backend.exception.OrderNotFoundException;
import com.quickbite.backend.exception.StatusTransitionException;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.model.StaffStatus;
import com.quickbite.backend.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

// S4-01: staff status rules in OrderService.updateStaffStatus
@ExtendWith(MockitoExtension.class)
class OrderStaffStatusServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private OrderService orderService;

    private Order paidOrder(String type, StaffStatus staffStatus) {
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        order.setUsername("testuser");
        order.setTotal(12.99);
        order.setType(type);
        order.setAddress("delivery".equals(type) ? "350 Victoria St" : "");
        order.setCreatedAt(1730563200000L);
        order.setPaid(true);
        order.setLast4("4242");
        order.setPaidAt(1730563260000L);
        order.setStaffStatus(staffStatus);
        return order;
    }

    private StatusUpdateRequest statusRequest(String status) {
        StatusUpdateRequest request = new StatusUpdateRequest();
        request.setStatus(status);
        return request;
    }

    private void stubFind(Order order) {
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.of(order));
    }

    private void stubSave() {
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    // Sends one update and checks the order ends up with the expected status.
    private void assertMoves(Order order, String status, StaffStatus expected) {
        Order result = orderService.updateStaffStatus("QB-123456", statusRequest(status));
        assertEquals(expected, result.getStaffStatus());
    }

    private void assertRefused(Order order, String status) {
        StaffStatus before = order.getStaffStatus();
        assertThrows(StatusTransitionException.class,
                () -> orderService.updateStaffStatus("QB-123456", statusRequest(status)));
        assertEquals(before, order.getStaffStatus());
    }

    @Test
    void newOrder_hasNoStaffStatus() {
        Order order = new Order();
        assertNull(order.getStaffStatus());
    }

    @Test
    void acceptsPlacedOrder() {
        Order order = paidOrder("delivery", null);
        stubFind(order);
        stubSave();

        assertMoves(order, "ACCEPTED", StaffStatus.ACCEPTED);
        verify(orderRepository).save(order);
    }

    @Test
    void rejectsPlacedOrder() {
        Order order = paidOrder("pickup", null);
        stubFind(order);
        stubSave();

        assertMoves(order, "REJECTED", StaffStatus.REJECTED);
    }

    @Test
    void deliveryOrder_movesThroughEveryStepInOrder() {
        Order order = paidOrder("delivery", null);
        stubFind(order);
        stubSave();

        assertMoves(order, "ACCEPTED", StaffStatus.ACCEPTED);
        assertMoves(order, "PREPARING", StaffStatus.PREPARING);
        assertMoves(order, "OUT_FOR_DELIVERY", StaffStatus.OUT_FOR_DELIVERY);
        assertMoves(order, "DELIVERED", StaffStatus.DELIVERED);
    }

    @Test
    void pickupOrder_movesThroughEveryStepInOrder() {
        Order order = paidOrder("pickup", null);
        stubFind(order);
        stubSave();

        assertMoves(order, "ACCEPTED", StaffStatus.ACCEPTED);
        assertMoves(order, "PREPARING", StaffStatus.PREPARING);
        assertMoves(order, "READY_FOR_PICKUP", StaffStatus.READY_FOR_PICKUP);
        assertMoves(order, "PICKED_UP", StaffStatus.PICKED_UP);
    }

    @Test
    void acceptsStatusNameInAnyCase() {
        Order order = paidOrder("delivery", StaffStatus.ACCEPTED);
        stubFind(order);
        stubSave();

        assertMoves(order, " preparing ", StaffStatus.PREPARING);
    }

    @Test
    void refusesSkippingAStep() {
        Order order = paidOrder("delivery", null);
        stubFind(order);

        assertRefused(order, "PREPARING");
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void refusesGoingBackwards() {
        Order order = paidOrder("delivery", StaffStatus.PREPARING);
        stubFind(order);

        assertRefused(order, "ACCEPTED");
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void refusesSettingTheSameStatusAgain() {
        Order order = paidOrder("delivery", StaffStatus.ACCEPTED);
        stubFind(order);

        assertRefused(order, "ACCEPTED");
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void refusesPickupStepOnDeliveryOrder() {
        Order order = paidOrder("delivery", StaffStatus.PREPARING);
        stubFind(order);

        assertRefused(order, "READY_FOR_PICKUP");
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void refusesDeliveryStepOnPickupOrder() {
        Order order = paidOrder("pickup", StaffStatus.PREPARING);
        stubFind(order);

        assertRefused(order, "OUT_FOR_DELIVERY");
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void refusesRejectingAnAcceptedOrder() {
        Order order = paidOrder("delivery", StaffStatus.ACCEPTED);
        stubFind(order);

        assertRefused(order, "REJECTED");
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void refusesAnyUpdateToARejectedOrder() {
        Order order = paidOrder("delivery", StaffStatus.REJECTED);
        stubFind(order);

        assertRefused(order, "ACCEPTED");
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void refusesAnyUpdateToAFinishedOrder() {
        Order delivered = paidOrder("delivery", StaffStatus.DELIVERED);
        stubFind(delivered);
        assertRefused(delivered, "PREPARING");

        Order pickedUp = paidOrder("pickup", StaffStatus.PICKED_UP);
        stubFind(pickedUp);
        assertRefused(pickedUp, "READY_FOR_PICKUP");

        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void refusesUnpaidOrder() {
        Order order = paidOrder("delivery", null);
        order.setPaid(false);
        order.setLast4(null);
        order.setPaidAt(null);
        stubFind(order);

        assertRefused(order, "ACCEPTED");
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void unknownStatus_isInvalidAndNoOrderIsLookedUp() {
        assertThrows(InvalidStatusException.class,
                () -> orderService.updateStaffStatus("QB-123456", statusRequest("COOKED")));
        verifyNoInteractions(orderRepository);
    }

    @Test
    void missingStatus_isInvalid() {
        assertThrows(InvalidStatusException.class,
                () -> orderService.updateStaffStatus("QB-123456", statusRequest(null)));
        assertThrows(InvalidStatusException.class,
                () -> orderService.updateStaffStatus("QB-123456", statusRequest("  ")));
        assertThrows(InvalidStatusException.class,
                () -> orderService.updateStaffStatus("QB-123456", null));
        verifyNoInteractions(orderRepository);
    }

    @Test
    void unknownOrder_throwsNotFound() {
        when(orderRepository.findByOrderNumber("QB-000000")).thenReturn(Optional.empty());

        assertThrows(OrderNotFoundException.class,
                () -> orderService.updateStaffStatus("QB-000000", statusRequest("ACCEPTED")));
        verify(orderRepository, never()).save(any(Order.class));
    }
}
