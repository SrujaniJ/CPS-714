package com.quickbite.backend.dto;

import com.quickbite.backend.model.Order;

// Body of GET /api/orders/{orderNumber}: the order itself plus its current status.
public class OrderTrackingResponse {

    private final Order order;
    private final OrderStatus status;

    public OrderTrackingResponse(Order order, OrderStatus status) {
        this.order = order;
        this.status = status;
    }

    public Order getOrder() {
        return order;
    }

    public OrderStatus getStatus() {
        return status;
    }
}
