package com.quickbite.backend.controller;

import com.quickbite.backend.exception.ApiExceptionHandler;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.repository.OrderRepository;
import com.quickbite.backend.service.OrderService;
import com.quickbite.backend.service.OrderStatusCalculator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// SB-06: GET /api/orders/{orderNumber} over HTTP/JSON with a frozen clock.
@WebMvcTest(OrderController.class)
@Import({OrderService.class, OrderStatusCalculator.class, ApiExceptionHandler.class})
class OrderControllerTrackingTest {

    private static final long NOW = 1_762_800_000_000L;
    private static final long MINUTE = 60_000L;

    @TestConfiguration
    static class FixedClockConfig {
        @Bean
        @Primary
        Clock fixedClock() {
            return Clock.fixed(Instant.ofEpochMilli(NOW), ZoneOffset.UTC);
        }
    }

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private OrderRepository orderRepository;

    private Order order(String type, boolean paid, Long paidAt) {
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        order.setUsername("testuser");
        order.setTotal(25.98);
        order.setType(type);
        order.setAddress("delivery".equals(type) ? "123 Yonge St" : "");
        order.setCreatedAt(NOW - 30 * MINUTE);
        order.setPaid(paid);
        order.setLast4(paid ? "4242" : null);
        order.setPaidAt(paidAt);
        return order;
    }

    @Test
    void getOrder_returnsOrderAndCalculatedStatusForPaidDelivery() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456"))
                .thenReturn(Optional.of(order("delivery", true, NOW - 7 * MINUTE)));

        mockMvc.perform(get("/api/orders/QB-123456"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.order.orderNumber").value("QB-123456"))
                .andExpect(jsonPath("$.order.paid").value(true))
                .andExpect(jsonPath("$.status.label").value("Out for Delivery"))
                .andExpect(jsonPath("$.status.stepIndex").value(2))
                .andExpect(jsonPath("$.status.steps.length()").value(4))
                .andExpect(jsonPath("$.status.unpaid").value(false));
    }

    @Test
    void getOrder_returnsPickupStepsForPickupOrder() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456"))
                .thenReturn(Optional.of(order("pickup", true, NOW - 10 * MINUTE)));

        mockMvc.perform(get("/api/orders/QB-123456"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status.label").value("Ready for Pickup"))
                .andExpect(jsonPath("$.status.steps.length()").value(3));
    }

    @Test
    void getOrder_marksUnpaidOrderAsAwaitingPayment() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456"))
                .thenReturn(Optional.of(order("delivery", false, null)));

        mockMvc.perform(get("/api/orders/QB-123456"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status.label").value("Awaiting payment"))
                .andExpect(jsonPath("$.status.stepIndex").value(0))
                .andExpect(jsonPath("$.status.unpaid").value(true));
    }

    @Test
    void getOrder_returns404ForUnknownOrder() throws Exception {
        when(orderRepository.findByOrderNumber("QB-000000")).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/orders/QB-000000"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").exists());
    }
}
