package com.quickbite.backend.model;

// Status set by restaurant staff from the staff dashboard (S4-01).
// An order starts with no staff status (null): it has been placed and paid
// but staff haven't acted on it yet.
//
//   delivery: (none) -> ACCEPTED -> PREPARING -> OUT_FOR_DELIVERY -> DELIVERED
//   pickup:   (none) -> ACCEPTED -> PREPARING -> READY_FOR_PICKUP -> PICKED_UP
//   either:   (none) -> REJECTED
//
// Stored as its name ("ACCEPTED"), which is also what the API sends and accepts.
public enum StaffStatus {
    ACCEPTED,
    REJECTED,
    PREPARING,
    OUT_FOR_DELIVERY,
    DELIVERED,
    READY_FOR_PICKUP,
    PICKED_UP
}
