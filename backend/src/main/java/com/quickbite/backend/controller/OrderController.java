package com.quickbite.backend.controller;

import com.quickbite.backend.dto.CreateOrderRequest;
import com.quickbite.backend.dto.OrderStatus;
import com.quickbite.backend.dto.OrderTrackingResponse;
import com.quickbite.backend.dto.PaymentRequest;
import com.quickbite.backend.dto.StatusUpdateRequest;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.service.OrderService;
import com.quickbite.backend.service.OrderStatusCalculator;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final OrderStatusCalculator orderStatusCalculator;

    public OrderController(OrderService orderService, OrderStatusCalculator orderStatusCalculator) {
        this.orderService = orderService;
        this.orderStatusCalculator = orderStatusCalculator;
    }

    @PostMapping
    public ResponseEntity<Order> createOrder(@RequestBody CreateOrderRequest request) {
        Order order = orderService.createOrder(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    @GetMapping
    public ResponseEntity<List<Order>> getOrdersForUser(@RequestParam String username) {
        List<Order> orders = orderService.getOrdersForUser(username);
        return ResponseEntity.ok(orders);
    }

    // Staff order queue for the staff dashboard (S4-03): paid orders that are not
    // rejected or finished, oldest first. "/queue" is matched before "/{orderNumber}"
    // because Spring prefers a literal path segment over a path variable.
    @GetMapping("/queue")
    public ResponseEntity<List<Order>> getStaffQueue() {
        return ResponseEntity.ok(orderService.getStaffQueue());
    }

    // Used by track order and confirmation. Status is calculated on every request
    // so it moves forward over time without anything being stored. 404 if not found.
    @GetMapping("/{orderNumber}")
    public ResponseEntity<OrderTrackingResponse> getOrder(@PathVariable String orderNumber) {
        Order order = orderService.getOrder(orderNumber);
        OrderStatus status = orderStatusCalculator.calculate(order);
        return ResponseEntity.ok(new OrderTrackingResponse(order, status));
    }

    // {orderNumber} is the "QB-123456" value the frontend already uses in ?order= links.
    // Errors (400/404/409) are returned as JSON by ApiExceptionHandler.
    @PostMapping("/{orderNumber}/pay")
    public ResponseEntity<Order> payOrder(@PathVariable String orderNumber,
                                          @RequestBody PaymentRequest request) {
        Order order = orderService.payOrder(orderNumber, request);
        return ResponseEntity.ok(order);
    }

    // Staff status update from the staff dashboard (S4-01), e.g. { "status": "PREPARING" }.
    // Moves the order one step at a time; 400 for an unknown status, 404 for an
    // unknown order, 409 if the order is unpaid or the step isn't allowed.
    @PatchMapping("/{orderNumber}/status")
    public ResponseEntity<Order> updateStaffStatus(@PathVariable String orderNumber,
                                                   @RequestBody StatusUpdateRequest request) {
        Order order = orderService.updateStaffStatus(orderNumber, request);
        return ResponseEntity.ok(order);
    }
}
