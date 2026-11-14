package com.quickbite.backend.controller;

import com.quickbite.backend.config.ClockConfig;
import com.quickbite.backend.exception.ApiExceptionHandler;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.model.StaffStatus;
import com.quickbite.backend.repository.OrderRepository;
import com.quickbite.backend.service.OrderService;
import com.quickbite.backend.service.OrderStatusCalculator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// S4-01: PATCH /api/orders/{orderNumber}/status over real HTTP/JSON.
// Uses the real OrderService with a mocked repository (no database needed).
@WebMvcTest(OrderController.class)
@Import({OrderService.class, OrderStatusCalculator.class, ClockConfig.class, ApiExceptionHandler.class})
class OrderControllerStatusTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private OrderRepository orderRepository;

    private Order paidDeliveryOrder() {
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        order.setUsername("testuser");
        order.setTotal(12.99);
        order.setType("delivery");
        order.setAddress("350 Victoria St");
        order.setCreatedAt(1730563200000L);
        order.setPaid(true);
        order.setLast4("4242");
        order.setPaidAt(1730563260000L);
        return order;
    }

    private ResultActions sendStatus(String json) throws Exception {
        return mockMvc.perform(patch("/api/orders/QB-123456/status")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));
    }

    @Test
    void returns200WithTheNewStaffStatus() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.of(paidDeliveryOrder()));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        sendStatus("{\"status\":\"ACCEPTED\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderNumber").value("QB-123456"))
                .andExpect(jsonPath("$.staffStatus").value("ACCEPTED"));
    }

    @Test
    void returns400ForUnknownStatus() throws Exception {
        sendStatus("{\"status\":\"COOKED\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void returns404ForUnknownOrder() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.empty());

        sendStatus("{\"status\":\"ACCEPTED\"}")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void returns409WhenAStepIsSkipped() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.of(paidDeliveryOrder()));

        sendStatus("{\"status\":\"DELIVERED\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").exists());
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void returns409ForUnpaidOrder() throws Exception {
        Order unpaid = paidDeliveryOrder();
        unpaid.setPaid(false);
        unpaid.setLast4(null);
        unpaid.setPaidAt(null);
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.of(unpaid));

        sendStatus("{\"status\":\"ACCEPTED\"}")
                .andExpect(status().isConflict());
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void returns409ForFinishedOrder() throws Exception {
        Order delivered = paidDeliveryOrder();
        delivered.setStaffStatus(StaffStatus.DELIVERED);
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.of(delivered));

        sendStatus("{\"status\":\"OUT_FOR_DELIVERY\"}")
                .andExpect(status().isConflict());
        verify(orderRepository, never()).save(any(Order.class));
    }
}
