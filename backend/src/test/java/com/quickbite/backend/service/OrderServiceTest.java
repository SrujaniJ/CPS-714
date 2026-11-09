package com.quickbite.backend.service;

import com.quickbite.backend.dto.CreateOrderRequest;
import com.quickbite.backend.dto.OrderItemRequest;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private OrderService orderService;

    private CreateOrderRequest basicRequest(String type, String address) {
        CreateOrderRequest request = new CreateOrderRequest();
        request.setUsername("testuser");
        request.setTotal(7.99);
        request.setType(type);
        request.setAddress(address);

        OrderItemRequest item = new OrderItemRequest();
        item.setMenuItemId(1L);
        item.setName("Bruschetta");
        item.setPrice(7.99);
        item.setQuantity(1);
        request.setItems(List.of(item));

        return request;
    }

    @Test
    void createOrder_generatesOrderNumberAndSavesWithCorrectDefaults() {
        when(orderRepository.existsByOrderNumber(any())).thenReturn(false);
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Order result = orderService.createOrder(basicRequest("pickup", ""));

        assertNotNull(result.getOrderNumber());
        assertTrue(result.getOrderNumber().startsWith("QB-"));
        assertEquals("testuser", result.getUsername());
        assertFalse(result.isPaid());
        assertNull(result.getLast4());
        assertNull(result.getPaidAt());
        assertEquals(1, result.getItems().size());
        verify(orderRepository).save(any(Order.class));
    }

    @Test
    void createOrder_clearsAddressForPickup() {
        when(orderRepository.existsByOrderNumber(any())).thenReturn(false);
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Order result = orderService.createOrder(basicRequest("pickup", "123 Main St"));

        assertEquals("", result.getAddress());
    }

    @Test
    void createOrder_keepsAddressForDelivery() {
        when(orderRepository.existsByOrderNumber(any())).thenReturn(false);
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Order result = orderService.createOrder(basicRequest("delivery", "123 Main St"));

        assertEquals("123 Main St", result.getAddress());
    }

    @Test
    void createOrder_retriesWhenOrderNumberAlreadyExists() {
        when(orderRepository.existsByOrderNumber(any()))
                .thenReturn(true)
                .thenReturn(false);
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Order result = orderService.createOrder(basicRequest("pickup", ""));

        assertNotNull(result.getOrderNumber());
        verify(orderRepository, times(2)).existsByOrderNumber(any());
    }

    
    @Test
    void getOrdersForUser_returnsOrdersFromRepository() {
        Order order1 = new Order();
        order1.setOrderNumber("QB-111111");
        Order order2 = new Order();
        order2.setOrderNumber("QB-222222");

        when(orderRepository.findByUsernameOrderByCreatedAtDesc("testuser"))
                .thenReturn(List.of(order1, order2));

        List<Order> result = orderService.getOrdersForUser("testuser");

        assertEquals(2, result.size());
        assertEquals("QB-111111", result.get(0).getOrderNumber());
        verify(orderRepository).findByUsernameOrderByCreatedAtDesc("testuser");
    }

    @Test
    void getOrdersForUser_returnsEmptyListWhenUserHasNoOrders() {
        when(orderRepository.findByUsernameOrderByCreatedAtDesc("newuser"))
                .thenReturn(List.of());

        List<Order> result = orderService.getOrdersForUser("newuser");

        assertTrue(result.isEmpty());
    }
}