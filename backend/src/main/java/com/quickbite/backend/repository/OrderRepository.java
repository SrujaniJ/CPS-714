package com.quickbite.backend.repository;

import com.quickbite.backend.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByOrderNumber(String orderNumber);

    List<Order> findByUsernameOrderByCreatedAtDesc(String username);

    boolean existsByOrderNumber(String orderNumber);

    // Staff order queue (S4-03): paid orders, oldest first.
    List<Order> findByPaidTrueOrderByCreatedAtAsc();
}