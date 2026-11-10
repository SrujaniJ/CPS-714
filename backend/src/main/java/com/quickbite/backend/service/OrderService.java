package com.quickbite.backend.service;

import com.quickbite.backend.dto.CreateOrderRequest;
import com.quickbite.backend.dto.OrderItemRequest;
import com.quickbite.backend.dto.PaymentRequest;
import com.quickbite.backend.exception.InvalidPaymentException;
import com.quickbite.backend.exception.OrderAlreadyPaidException;
import com.quickbite.backend.exception.OrderNotFoundException;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.model.OrderItem;
import com.quickbite.backend.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Random;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private static final Pattern LAST4_PATTERN = Pattern.compile("\\d{4}");

    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public Order createOrder(CreateOrderRequest request) {
        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUsername(request.getUsername());
        order.setTotal(request.getTotal());
        order.setType(request.getType());
        order.setAddress("delivery".equals(request.getType()) ? request.getAddress() : "");
        order.setCreatedAt(System.currentTimeMillis());
        order.setPaid(false);
        order.setItems(buildItems(request.getItems(), order));

        return orderRepository.save(order);
    }

    public List<Order> getOrdersForUser(String username) {
        return orderRepository.findByUsernameOrderByCreatedAtDesc(username);
    }

    public Order getOrder(String orderNumber) {
        return orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new OrderNotFoundException(orderNumber));
    }

    // Marks an order as paid. Only last4 is accepted and stored; a request that
    // also carries the card number, CVV or any other field is rejected, so card
    // data can't reach the database even if the frontend sends it by mistake.
    public Order payOrder(String orderNumber, PaymentRequest request) {
        if (request == null) {
            throw new InvalidPaymentException("Payment details are required.");
        }
        if (!request.getExtraFields().isEmpty()) {
            throw new InvalidPaymentException(
                    "Only last4 can be sent. The full card number and CVV are never accepted.");
        }
        String last4 = request.getLast4();
        if (last4 == null || !LAST4_PATTERN.matcher(last4).matches()) {
            throw new InvalidPaymentException("last4 must be exactly 4 digits.");
        }

        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new OrderNotFoundException(orderNumber));
        if (order.isPaid()) {
            throw new OrderAlreadyPaidException(orderNumber);
        }

        order.setPaid(true);
        order.setLast4(last4);
        order.setPaidAt(System.currentTimeMillis());
        return orderRepository.save(order);
    }

    private List<OrderItem> buildItems(List<OrderItemRequest> itemRequests, Order order) {
        return itemRequests.stream().map(itemRequest -> {
            OrderItem item = new OrderItem();
            item.setMenuItemId(itemRequest.getMenuItemId());
            item.setName(itemRequest.getName());
            item.setPrice(itemRequest.getPrice());
            item.setQuantity(itemRequest.getQuantity());
            item.setOrder(order);
            return item;
        }).collect(Collectors.toList());
    }

    private String generateOrderNumber() {
        Random random = new Random();
        String number;
        do {
            number = "QB-" + (100000 + random.nextInt(900000));
        } while (orderRepository.existsByOrderNumber(number));
        return number;
    }
}