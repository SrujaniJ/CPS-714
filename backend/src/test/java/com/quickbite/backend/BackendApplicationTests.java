package com.quickbite.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

// Smoke test: confirms the whole Spring context (entities, config) wires up
// correctly. Service-level JUnit tests for the actual order/payment logic
// are added in SB-02 onward.
@SpringBootTest
class BackendApplicationTests {

    @Test
    void contextLoads() {
    }
}
