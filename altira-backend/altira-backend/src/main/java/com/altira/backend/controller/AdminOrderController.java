package com.altira.backend.controller;

import com.altira.backend.dto.AddressDtos.AddressResponse;
import com.altira.backend.dto.OrderDtos.OrderItemDto;
import com.altira.backend.model.Address;
import com.altira.backend.model.Order;
import com.altira.backend.repository.OrderRepository;
import com.altira.backend.security.EmailService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private static final List<String> ALLOWED_STATUSES = List.of(
            "PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"
    );

    private final OrderRepository orders;
    private final EmailService emailService;

    public AdminOrderController(OrderRepository orders, EmailService emailService) {
        this.orders = orders;
        this.emailService = emailService;
    }

    public record UpdateOrderRequest(
            String orderStatus,
            String paymentStatus,
            String trackingNumber,
            String returnStatus,
            String cancellationReason) {}

    @GetMapping
    public List<Map<String, Object>> listAll() {
        return orders.findAll().stream()
                .sorted(Comparator.comparing(Order::getCreatedAt).reversed())
                .map(this::toAdminOrder)
                .toList();
    }

    @PatchMapping("/{id}")
    public Map<String, Object> update(@PathVariable Long id, @RequestBody UpdateOrderRequest req) {
        Order o = orders.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        String previousStatus = o.getOrderStatus();
        boolean statusChanged = false;

        if (req.orderStatus() != null && !req.orderStatus().isBlank()) {
            String next = req.orderStatus().trim().toUpperCase();
            if (!ALLOWED_STATUSES.contains(next)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid order status");
            }
            if ("DELIVERED".equalsIgnoreCase(previousStatus)
                    && ("CANCELLED".equals(next) || "RETURNED".equals(next))) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Delivered orders cannot be cancelled or returned from here");
            }
            if (!next.equalsIgnoreCase(previousStatus)) {
                statusChanged = true;
            }
            if ("CANCELLED".equals(next) && !"CANCELLED".equalsIgnoreCase(o.getOrderStatus())) {
                o.cancel(req.cancellationReason() != null ? req.cancellationReason() : "Cancelled by admin");
            } else {
                o.setOrderStatus(next);
            }
        }
        if (req.paymentStatus() != null && !req.paymentStatus().isBlank()) {
            o.setPaymentStatus(req.paymentStatus().trim().toUpperCase());
        }
        if (req.trackingNumber() != null) {
            o.setTrackingNumber(req.trackingNumber().trim().isEmpty() ? null : req.trackingNumber().trim());
        }
        if (req.returnStatus() != null && !req.returnStatus().isBlank()) {
            o.setReturnStatus(req.returnStatus().trim().toUpperCase());
        }

        Order saved = orders.save(o);
        if (statusChanged && saved.getUser() != null) {
            emailService.sendOrderStatusEmail(saved.getUser().getEmail(), saved.getUser().getName(), saved);
        }
        return toAdminOrder(saved);
    }

    private Map<String, Object> toAdminOrder(Order o) {
        Address a = o.getAddress();
        AddressResponse addr = a != null ? new AddressResponse(
                a.getId(), a.getFullName(), a.getPhone(), a.getStreet(),
                a.getCity(), a.getState(), a.getPincode(), a.getLandmark(),
                a.getLatitude(), a.getLongitude()
        ) : null;

        List<OrderItemDto> items = o.getItems().stream()
                .map(i -> new OrderItemDto(i.getProductId(), i.getProductName(), i.getPrice(), i.getQty()))
                .toList();

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", o.getId());
        m.put("invoiceNumber", o.getInvoiceNumber());
        m.put("customerName", o.getUser() != null ? o.getUser().getName() : (a != null ? a.getFullName() : "Customer"));
        m.put("customerEmail", o.getUser() != null ? o.getUser().getEmail() : "");
        m.put("customerPhone", a != null ? a.getPhone() : "");
        m.put("address", addr);
        m.put("items", items);
        m.put("couponCode", o.getCouponCode());
        m.put("subtotal", o.getSubtotal());
        m.put("discount", o.getDiscount());
        m.put("shipping", o.getShipping());
        m.put("total", o.getTotal());
        m.put("paymentMethod", o.getPaymentMethod());
        m.put("paymentStatus", o.getPaymentStatus());
        m.put("orderStatus", o.getOrderStatus());
        m.put("razorpayOrderId", o.getRazorpayOrderId());
        m.put("razorpayPaymentId", o.getRazorpayPaymentId());
        m.put("trackingNumber", o.getTrackingNumber());
        m.put("returnStatus", o.getReturnStatus());
        m.put("cancellationReason", o.getCancellationReason());
        m.put("createdAt", o.getCreatedAt());
        return m;
    }
}
