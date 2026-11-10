package com.quickbite.backend.dto;

import java.util.List;

// Tracking status for one order, same shape track-order.js used to build:
// { label: "Preparing", stepIndex: 1, steps: [...], unpaid: false }
public class OrderStatus {

    private final String label;
    private final int stepIndex;
    private final List<String> steps;
    private final boolean unpaid;

    public OrderStatus(String label, int stepIndex, List<String> steps, boolean unpaid) {
        this.label = label;
        this.stepIndex = stepIndex;
        this.steps = steps;
        this.unpaid = unpaid;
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
}
