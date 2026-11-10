package com.quickbite.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

// Order status depends on "now". Injecting a Clock instead of calling
// System.currentTimeMillis() lets tests freeze time and check exact boundaries.
@Configuration
public class ClockConfig {

    @Bean
    public Clock clock() {
        return Clock.systemUTC();
    }
}
