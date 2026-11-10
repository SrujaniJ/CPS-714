package com.quickbite.backend.controller;

import com.quickbite.backend.config.ClockConfig;
import com.quickbite.backend.exception.ApiExceptionHandler;
import com.quickbite.backend.model.Order;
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

import java.util.Optional;

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// SB-05: proves the rules hold over real HTTP/JSON, not only inside the service.
// Uses the real OrderService with a mocked repository (no database needed).
@WebMvcTest(OrderController.class)
@Import({OrderService.class, OrderStatusCalculator.class, ClockConfig.class, ApiExceptionHandler.class})
class OrderControllerPaymentTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private OrderRepository orderRepository;

    private Order unpaidOrder() {
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        order.setUsername("testuser");
        order.setTotal(12.99);
        order.setType("pickup");
        order.setAddress("");
        order.setCreatedAt(1730563200000L);
        order.setPaid(false);
        return order;
    }

    private void payWith(String json, int expectedStatus) throws Exception {
        mockMvc.perform(post("/api/orders/QB-123456/pay")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().is(expectedStatus));
    }

    @Test
    void pay_returns200WithPaidOrderAndNoCardData() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.of(unpaidOrder()));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(post("/api/orders/QB-123456/pay")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"last4\":\"4242\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderNumber").value("QB-123456"))
                .andExpect(jsonPath("$.paid").value(true))
                .andExpect(jsonPath("$.last4").value("4242"))
                .andExpect(jsonPath("$.paidAt").isNumber())
                .andExpect(content().string(not(containsString("cardNumber"))))
                .andExpect(content().string(not(containsString("cvv"))));
    }

    @Test
    void pay_returns400WhenFullCardNumberIsSent() throws Exception {
        mockMvc.perform(post("/api/orders/QB-123456/pay")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"last4\":\"4242\",\"cardNumber\":\"4242424242424242\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void pay_returns400WhenCvvIsSent() throws Exception {
        payWith("{\"last4\":\"4242\",\"cvv\":\"123\"}", 400);
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void pay_returns400WhenLast4IsAFullCardNumber() throws Exception {
        payWith("{\"last4\":\"4242424242424242\"}", 400);
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void pay_returns404ForUnknownOrder() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.empty());

        payWith("{\"last4\":\"4242\"}", 404);
    }

    @Test
    void pay_returns409WhenOrderIsAlreadyPaid() throws Exception {
        Order paid = unpaidOrder();
        paid.setPaid(true);
        paid.setLast4("1111");
        paid.setPaidAt(1730563300000L);
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.of(paid));

        payWith("{\"last4\":\"4242\"}", 409);
        verify(orderRepository, never()).save(any(Order.class));
    }
}
