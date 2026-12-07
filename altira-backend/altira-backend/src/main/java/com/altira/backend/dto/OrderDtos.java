package com.altira.backend.dto;

import com.altira.backend.dto.AddressDtos.AddressResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {}

    public record OrderItemDto(
            @NotBlank(message = "Product ID is required") String productId,
            @NotBlank(message = "Product name is required") String productName,
            @Min(0) int price,
            @Min(1) int qty) {}

    public record CreateOrderRequest(
            @NotNull(message = "Address is required") Long addressId,
            @NotEmpty(message = "Order must have at least one item") @Valid List<OrderItemDto> items,
            String couponCode,
            @Min(0) int subtotal,
            @Min(0) int discount,
            @Min(0) int shipping,
            @Min(0) int total,
            @NotBlank(message = "Payment method is required") String paymentMethod,
            String razorpayOrderId,
            String razorpayPaymentId) {}

    public record CancelOrderRequest(String reason) {}

    public record OrderResponse(
            Long id,
            Long addressId,
            AddressResponse address,
            List<OrderItemDto> items,
            String couponCode,
            int subtotal,
            int discount,
            int shipping,
            int total,
            String paymentMethod,
            String paymentStatus,
            String orderStatus,
            String razorpayOrderId,
            String razorpayPaymentId,
            String invoiceNumber,
            String cancellationReason,
            String trackingNumber,
            String returnStatus,
            LocalDateTime cancelledAt,
            LocalDateTime createdAt) {}
}
