package com.quickbite.backend.controller;

import com.quickbite.backend.dto.CreateOrderRequest;
import com.quickbite.backend.dto.PaymentRequest;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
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

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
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

    // {orderNumber} is the "QB-123456" value the frontend already uses in ?order= links.
    // Errors (400/404/409) are returned as JSON by ApiExceptionHandler.
    @PostMapping("/{orderNumber}/pay")
    public ResponseEntity<Order> payOrder(@PathVariable String orderNumber,
                                          @RequestBody PaymentRequest request) {
        Order order = orderService.payOrder(orderNumber, request);
        return ResponseEntity.ok(order);
    }
}