package com.quickbite.backend.dto;

import java.util.List;

// Tracking status for one order, same shape track-order.js draws:
// { label: "Preparing", stepIndex: 1, steps: [...], unpaid: false, rejected: false }
public class OrderStatus {

    private final String label;
    private final int stepIndex;
    private final List<String> steps;
    private final boolean unpaid;
    // true when restaurant staff rejected the order (S4-02)
    private final boolean rejected;

    public OrderStatus(String label, int stepIndex, List<String> steps, boolean unpaid, boolean rejected) {
        this.label = label;
        this.stepIndex = stepIndex;
        this.steps = steps;
        this.unpaid = unpaid;
        this.rejected = rejected;
    }

    public String getLabel() {
        return label;
    }

    public int getStepIndex() {
        return stepIndex;
    }

    public List<String> getSteps() {
        return steps;
    }

    public boolean isUnpaid() {
        return unpaid;
    }

    public boolean isRejected() {
        return rejected;
    }
}
