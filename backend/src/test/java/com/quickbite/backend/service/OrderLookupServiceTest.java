package com.quickbite.backend.service;

import com.quickbite.backend.exception.OrderNotFoundException;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

// SB-06: looking up a single order by its order number
@ExtendWith(MockitoExtension.class)
class OrderLookupServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private OrderService orderService;

    @Test
    void getOrder_returnsOrderWithThatNumber() {
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.of(order));

        assertSame(order, orderService.getOrder("QB-123456"));
    }

    @Test
    void getOrder_throwsNotFoundForUnknownNumber() {
        when(orderRepository.findByOrderNumber("QB-000000")).thenReturn(Optional.empty());

        assertThrows(OrderNotFoundException.class, () -> orderService.getOrder("QB-000000"));
    }
}
