package com.quickbite.backend.service;

import com.quickbite.backend.dto.PaymentRequest;
import com.quickbite.backend.exception.InvalidPaymentException;
import com.quickbite.backend.exception.OrderAlreadyPaidException;
import com.quickbite.backend.exception.OrderNotFoundException;
import com.quickbite.backend.model.Order;
import com.quickbite.backend.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// SB-05: payment rules in OrderService.payOrder
@ExtendWith(MockitoExtension.class)
class OrderPaymentServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private OrderService orderService;

    private Order unpaidOrder() {
        Order order = new Order();
        order.setOrderNumber("QB-123456");
        order.setUsername("testuser");
        order.setTotal(12.99);
        order.setType("pickup");
        order.setAddress("");
        order.setCreatedAt(System.currentTimeMillis());
        order.setPaid(false);
        return order;
    }

    private PaymentRequest paymentWithLast4(String last4) {
        PaymentRequest request = new PaymentRequest();
        request.setLast4(last4);
        return request;
    }

    @Test
    void payOrder_setsPaidLast4AndPaidAt() {
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.of(unpaidOrder()));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        long before = System.currentTimeMillis();
        Order result = orderService.payOrder("QB-123456", paymentWithLast4("4242"));
        long after = System.currentTimeMillis();

        assertTrue(result.isPaid());
        assertEquals("4242", result.getLast4());
        assertNotNull(result.getPaidAt());
        assertTrue(result.getPaidAt() >= before && result.getPaidAt() <= after);
        verify(orderRepository).save(result);
    }

    @Test
    void payOrder_rejectsFullCardNumber() {
        PaymentRequest request = paymentWithLast4("4242");
        request.addExtraField("cardNumber", "4242424242424242");

        assertThrows(InvalidPaymentException.class,
                () -> orderService.payOrder("QB-123456", request));
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void payOrder_rejectsCvv() {
        PaymentRequest request = paymentWithLast4("4242");
        request.addExtraField("cvv", "123");

        assertThrows(InvalidPaymentException.class,
                () -> orderService.payOrder("QB-123456", request));
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void payOrder_rejectsAnyOtherExtraField() {
        PaymentRequest request = paymentWithLast4("4242");
        request.addExtraField("expiry", "12/29");

        assertThrows(InvalidPaymentException.class,
                () -> orderService.payOrder("QB-123456", request));
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void payOrder_rejectsFullCardNumberSentAsLast4() {
        assertThrows(InvalidPaymentException.class,
                () -> orderService.payOrder("QB-123456", paymentWithLast4("4242424242424242")));
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void payOrder_rejectsLast4ThatIsNotFourDigits() {
        assertThrows(InvalidPaymentException.class,
                () -> orderService.payOrder("QB-123456", paymentWithLast4("42a2")));
        assertThrows(InvalidPaymentException.class,
                () -> orderService.payOrder("QB-123456", paymentWithLast4("424")));
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void payOrder_rejectsMissingLast4() {
        assertThrows(InvalidPaymentException.class,
                () -> orderService.payOrder("QB-123456", paymentWithLast4(null)));
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void payOrder_throwsNotFoundForUnknownOrder() {
        when(orderRepository.findByOrderNumber("QB-000000")).thenReturn(Optional.empty());

        assertThrows(OrderNotFoundException.class,
                () -> orderService.payOrder("QB-000000", paymentWithLast4("4242")));
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void payOrder_rejectsAlreadyPaidOrderAndKeepsOriginalPayment() {
        Order paid = unpaidOrder();
        paid.setPaid(true);
        paid.setLast4("1111");
        paid.setPaidAt(1730563200000L);
        when(orderRepository.findByOrderNumber("QB-123456")).thenReturn(Optional.of(paid));

        assertThrows(OrderAlreadyPaidException.class,
                () -> orderService.payOrder("QB-123456", paymentWithLast4("4242")));
        assertEquals("1111", paid.getLast4());
        assertEquals(1730563200000L, paid.getPaidAt());
        verify(orderRepository, never()).save(any(Order.class));
    }
}
