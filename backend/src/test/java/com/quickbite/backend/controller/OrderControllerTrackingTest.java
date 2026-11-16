package com.quickbite.backend.controller;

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

import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// GET /api/orders/{orderNumber} over HTTP/JSON (SB-06), with the status taken
// from the staff status since S4-02.
@WebMvcTest(OrderController.class)
@Import({OrderService.class, OrderStatusCalculator.class, ApiExceptionHandler.class})
class OrderControllerTrackingTest {

    private static final long MINUTE = 60_000L;

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private OrderRepository orderRepository;

    private Order order(String type, boolean paid, StaffStatus staffStatus) {
        long now = System.currentTimeMillis();
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        order.setUsername("testuser");
        order.setTotal(25.98);
        order.setType(type);
        order.setAddress("delivery".equals(type) ? "123 Yonge St" : "");
        order.setCreatedAt(now - 30 * MINUTE);
        order.setPaid(paid);
        order.setLast4(paid ? "4242" : null);
        order.setPaidAt(paid ? now - 29 * MINUTE : null);
        order.setStaffStatus(staffStatus);
        return order;
    }

    @Test
    void getOrder_returnsOrderAndStaffStatusForPaidDelivery() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456"))
                .thenReturn(Optional.of(order("delivery", true, StaffStatus.OUT_FOR_DELIVERY)));

        mockMvc.perform(get("/api/orders/QB-123456"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.order.orderNumber").value("QB-123456"))
                .andExpect(jsonPath("$.order.paid").value(true))
                .andExpect(jsonPath("$.order.staffStatus").value("OUT_FOR_DELIVERY"))
                .andExpect(jsonPath("$.status.label").value("Out for Delivery"))
                .andExpect(jsonPath("$.status.stepIndex").value(2))
                .andExpect(jsonPath("$.status.steps.length()").value(4))
                .andExpect(jsonPath("$.status.unpaid").value(false))
                .andExpect(jsonPath("$.status.rejected").value(false));
    }

    @Test
    void getOrder_returnsPickupStepsForPickupOrder() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456"))
                .thenReturn(Optional.of(order("pickup", true, StaffStatus.READY_FOR_PICKUP)));

        mockMvc.perform(get("/api/orders/QB-123456"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status.label").value("Ready for Pickup"))
                .andExpect(jsonPath("$.status.steps.length()").value(4))
                .andExpect(jsonPath("$.status.steps[3]").value("Picked Up"));
    }

    @Test
    void getOrder_paidOrderNotSeenByStaffStaysOnOrderPlaced() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456"))
                .thenReturn(Optional.of(order("delivery", true, null)));

        mockMvc.perform(get("/api/orders/QB-123456"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status.label").value("Order Placed"))
                .andExpect(jsonPath("$.status.stepIndex").value(0));
    }

    @Test
    void getOrder_flagsRejectedOrder() throws Exception {
        when(orderRepository.findByOrderNumber("QB-123456"))
                .thenReturn(Optional.of(order("delivery", true, StaffStatus.REJECTED)));

        mockMvc.perform(get("/api/orders/QB-123456"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status.label").value("Rejected by the restaurant"))
                .andExpect(jsonPath("$.status.rejected").value(true));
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
