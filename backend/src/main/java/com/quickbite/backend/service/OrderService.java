package com.quickbite.backend.service;

import com.quickbite.backend.dto.CreateOrderRequest;
import com.quickbite.backend.dto.OrderItemRequest;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.model.OrderItem;
import com.quickbite.backend.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class OrderService {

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