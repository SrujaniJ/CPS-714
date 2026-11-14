package com.quickbite.backend.dto;

// Body of PATCH /api/orders/{orderNumber}/status, e.g. { "status": "PREPARING" }.
// status is checked against StaffStatus in OrderService.
public class StatusUpdateRequest {

    private String status;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
