package com.quickbite.backend.service;

import com.quickbite.backend.model.Order;
import com.quickbite.backend.model.StaffStatus;
import com.quickbite.backend.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

// S4-03: staff order queue in OrderService.getStaffQueue
@ExtendWith(MockitoExtension.class)
class OrderQueueServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private OrderService orderService;

    private Order paidOrder(String number, long createdAt, StaffStatus staffStatus) {
        Order order = new Order();
        order.setOrderNumber(number);
        order.setUsername("testuser");
        order.setTotal(12.99);
        order.setType("delivery");
        order.setAddress("350 Victoria St");
        order.setCreatedAt(createdAt);
        order.setPaid(true);
        order.setLast4("4242");
        order.setPaidAt(createdAt + 60_000L);
        order.setStaffStatus(staffStatus);
        return order;
    }

    private List<String> numbers(List<Order> orders) {
        return orders.stream().map(Order::getOrderNumber).collect(Collectors.toList());
    }

    @Test
    void queue_isEmptyWhenThereAreNoPaidOrders() {
        when(orderRepository.findByPaidTrueOrderByCreatedAtAsc()).thenReturn(List.of());

        assertTrue(orderService.getStaffQueue().isEmpty());
    }

    @Test
    void queue_keepsNewAndInProgressOrdersInTheOrderTheyCameIn() {
        when(orderRepository.findByPaidTrueOrderByCreatedAtAsc()).thenReturn(List.of(
                paidOrder("QB-100001", 1000L, null),
                paidOrder("QB-100002", 2000L, StaffStatus.ACCEPTED),
                paidOrder("QB-100003", 3000L, StaffStatus.PREPARING),
                paidOrder("QB-100004", 4000L, StaffStatus.OUT_FOR_DELIVERY),
                paidOrder("QB-100005", 5000L, StaffStatus.READY_FOR_PICKUP)));

        assertEquals(List.of("QB-100001", "QB-100002", "QB-100003", "QB-100004", "QB-100005"),
                numbers(orderService.getStaffQueue()));
    }

    @Test
    void queue_leavesOutRejectedAndFinishedOrders() {
        when(orderRepository.findByPaidTrueOrderByCreatedAtAsc()).thenReturn(List.of(
                paidOrder("QB-100001", 1000L, StaffStatus.REJECTED),
                paidOrder("QB-100002", 2000L, null),
                paidOrder("QB-100003", 3000L, StaffStatus.DELIVERED),
                paidOrder("QB-100004", 4000L, StaffStatus.PICKED_UP),
                paidOrder("QB-100005", 5000L, StaffStatus.PREPARING)));

        assertEquals(List.of("QB-100002", "QB-100005"), numbers(orderService.getStaffQueue()));
    }

    @Test
    void queue_isEmptyWhenEveryOrderIsFinished() {
        when(orderRepository.findByPaidTrueOrderByCreatedAtAsc()).thenReturn(List.of(
                paidOrder("QB-100001", 1000L, StaffStatus.DELIVERED),
                paidOrder("QB-100002", 2000L, StaffStatus.REJECTED)));

        assertTrue(orderService.getStaffQueue().isEmpty());
    }
}
