package com.quickbite.backend.dto;

import com.fasterxml.jackson.annotation.JsonAnySetter;

import java.util.LinkedHashSet;
import java.util.Set;

// Body of POST /api/orders/{orderNumber}/pay.
// The only field the API accepts is last4. Any other field (cardNumber, cvv,
// expiry, anything else) is collected in extraFields so OrderService can
// reject the whole request instead of silently ignoring it.
public class PaymentRequest {

    private String last4;

    private final Set<String> extraFields = new LinkedHashSet<>();

    public String getLast4() {
        return last4;
    }

    public void setLast4(String last4) {
        this.last4 = last4;
    }

    public Set<String> getExtraFields() {
        return extraFields;
    }

    // Jackson calls this for every JSON key that has no matching setter.
    @JsonAnySetter
    public void addExtraField(String name, Object value) {
        extraFields.add(name);
    }
}
