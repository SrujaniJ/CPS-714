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
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.hamcrest.Matchers.nullValue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// S4-03: GET /api/orders/queue over real HTTP/JSON.
// Uses the real OrderService with a mocked repository (no database needed).
@WebMvcTest(OrderController.class)
@Import({OrderService.class, OrderStatusCalculator.class, ClockConfig.class, ApiExceptionHandler.class})
class OrderControllerQueueTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private OrderRepository orderRepository;

    private Order paidOrder(String number, long createdAt, StaffStatus staffStatus) {
        Order order = new Order();
        order.setOrderNumber(number);
        order.setUsername("testuser");
        order.setTotal(12.99);
        order.setType("pickup");
        order.setAddress("");
        order.setCreatedAt(createdAt);
        order.setPaid(true);
        order.setLast4("4242");
        order.setPaidAt(createdAt + 60_000L);
        order.setStaffStatus(staffStatus);
        return order;
    }

    @Test
    void returnsActiveOrdersOldestFirst() throws Exception {
        when(orderRepository.findByPaidTrueOrderByCreatedAtAsc()).thenReturn(List.of(
                paidOrder("QB-100001", 1000L, null),
                paidOrder("QB-100002", 2000L, StaffStatus.DELIVERED),
                paidOrder("QB-100003", 3000L, StaffStatus.PREPARING)));

        mockMvc.perform(get("/api/orders/queue"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].orderNumber").value("QB-100001"))
                .andExpect(jsonPath("$[0].staffStatus").value(nullValue()))
                .andExpect(jsonPath("$[1].orderNumber").value("QB-100003"))
                .andExpect(jsonPath("$[1].staffStatus").value("PREPARING"));
    }

    @Test
    void returnsEmptyArrayWhenNothingIsWaiting() throws Exception {
        when(orderRepository.findByPaidTrueOrderByCreatedAtAsc()).thenReturn(List.of());

        mockMvc.perform(get("/api/orders/queue"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void queuePathIsNotTreatedAsAnOrderNumber() throws Exception {
        when(orderRepository.findByPaidTrueOrderByCreatedAtAsc()).thenReturn(List.of());

        mockMvc.perform(get("/api/orders/queue"))
                .andExpect(status().isOk());
        verify(orderRepository, never()).findByOrderNumber(anyString());
    }
}
