package com.quickbite.backend.service;

import com.quickbite.backend.dto.CreateOrderRequest;
import com.quickbite.backend.dto.OrderItemRequest;
import com.quickbite.backend.dto.PaymentRequest;
import com.quickbite.backend.dto.StatusUpdateRequest;
import com.quickbite.backend.exception.InvalidPaymentException;
import com.quickbite.backend.exception.InvalidStatusException;
import com.quickbite.backend.exception.OrderAlreadyPaidException;
import com.quickbite.backend.exception.OrderNotFoundException;
import com.quickbite.backend.exception.StatusTransitionException;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.model.OrderItem;
import com.quickbite.backend.model.StaffStatus;
import com.quickbite.backend.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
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

    // Staff order queue (S4-03): every paid order staff still have to act on,
    // oldest first so orders are prepared in the order they came in. Rejected,
    // delivered and picked-up orders are left out. Unpaid orders are left out
    // because the restaurant doesn't start them until they're paid.
    public List<Order> getStaffQueue() {
        return orderRepository.findByPaidTrueOrderByCreatedAtAsc().stream()
                .filter(order -> !isFinished(order.getStaffStatus()))
                .collect(Collectors.toList());
    }

    // A status with no next step (REJECTED, DELIVERED, PICKED_UP). Done in Java
    // rather than in the query because a SQL "NOT IN" would also drop orders
    // with no staff status yet (null), which are exactly the new ones.
    static boolean isFinished(StaffStatus status) {
        return status == StaffStatus.REJECTED
                || status == StaffStatus.DELIVERED
                || status == StaffStatus.PICKED_UP;
    }

    // Staff status update (S4-01). The request is checked before the order is
    // looked up, the same as payOrder. Staff move an order one step at a time,
    // in the order shown in StaffStatus; anything else is rejected with 409 and
    // the order is left unchanged.
    public Order updateStaffStatus(String orderNumber, StatusUpdateRequest request) {
        StaffStatus next = parseStaffStatus(request);

        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new OrderNotFoundException(orderNumber));
        if (!order.isPaid()) {
            throw new StatusTransitionException(
                    "Order " + orderNumber + " has not been paid yet, so staff can't update it.");
        }

        StaffStatus current = order.getStaffStatus();
        if (!allowedNextStatuses(current, OrderStatusCalculator.isPickup(order)).contains(next)) {
            String from = current == null ? "placed" : current.name();
            throw new StatusTransitionException(
                    "Order " + orderNumber + " can't move from " + from + " to " + next.name() + ".");
        }

        order.setStaffStatus(next);
        return orderRepository.save(order);
    }

    // Accepts the status name in any case ("preparing" or "PREPARING").
    private StaffStatus parseStaffStatus(StatusUpdateRequest request) {
        if (request == null || request.getStatus() == null || request.getStatus().isBlank()) {
            throw new InvalidStatusException("status is required.");
        }
        try {
            return StaffStatus.valueOf(request.getStatus().trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new InvalidStatusException("Unknown status: " + request.getStatus() + ".");
        }
    }

    // The statuses staff may set next. Rejecting is only possible before the
    // order is accepted; REJECTED, DELIVERED and PICKED_UP are final.
    static List<StaffStatus> allowedNextStatuses(StaffStatus current, boolean pickup) {
        if (current == null) {
            return List.of(StaffStatus.ACCEPTED, StaffStatus.REJECTED);
        }
        switch (current) {
            case ACCEPTED:
                return List.of(StaffStatus.PREPARING);
            case PREPARING:
                return List.of(pickup ? StaffStatus.READY_FOR_PICKUP : StaffStatus.OUT_FOR_DELIVERY);
            case OUT_FOR_DELIVERY:
                return pickup ? List.of() : List.of(StaffStatus.DELIVERED);
            case READY_FOR_PICKUP:
                return pickup ? List.of(StaffStatus.PICKED_UP) : List.of();
            default:
                return List.of();
        }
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