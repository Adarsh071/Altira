package com.altira.backend.controller;

import com.altira.backend.dto.AddressDtos.AddressResponse;
import com.altira.backend.dto.OrderDtos.CancelOrderRequest;
import com.altira.backend.dto.OrderDtos.CreateOrderRequest;
import com.altira.backend.dto.OrderDtos.OrderItemDto;
import com.altira.backend.dto.OrderDtos.OrderResponse;
import com.altira.backend.model.Address;
import com.altira.backend.model.Order;
import com.altira.backend.model.Order.OrderItem;
import com.altira.backend.model.User;
import com.altira.backend.model.InventoryTransaction;
import com.altira.backend.repository.AddressRepository;
import com.altira.backend.repository.InventoryTransactionRepository;
import com.altira.backend.repository.OrderRepository;
import com.altira.backend.repository.ProductRepository;
import com.altira.backend.repository.UserRepository;
import com.altira.backend.security.EmailService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderRepository orders;
    private final AddressRepository addresses;
    private final UserRepository users;
    private final ProductRepository products;
    private final InventoryTransactionRepository ledger;
    private final EmailService emailService;

    public OrderController(OrderRepository orders, AddressRepository addresses,
                           UserRepository users, ProductRepository products,
                           InventoryTransactionRepository ledger, EmailService emailService) {
        this.orders = orders;
        this.addresses = addresses;
        this.users = users;
        this.products = products;
        this.ledger = ledger;
        this.emailService = emailService;
    }

    @GetMapping
    public List<OrderResponse> list(Authentication authentication) {
        User user = getCurrentUser(authentication);
        return orders.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public OrderResponse getOne(Authentication authentication, @PathVariable Long id) {
        User user = getCurrentUser(authentication);
        Order order = orders.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        return toResponse(order);
    }

    @PostMapping
    public ResponseEntity<OrderResponse> create(Authentication authentication,
                                                @Valid @RequestBody CreateOrderRequest req) {
        User user = getCurrentUser(authentication);
        Address address = addresses.findByIdAndUserId(req.addressId(), user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected address not found"));

        String method = req.paymentMethod().trim().toUpperCase();
        if (!List.of("COD", "RAZORPAY", "UPI", "CARD").contains(method)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported payment method");
        }
        String paymentStatus = method.equals("COD") ? "PENDING" : "PAID";

        List<OrderItem> items = req.items().stream()
                .map(i -> new OrderItem(i.productId(), i.productName(), i.price(), i.qty()))
                .toList();

        Order saved = orders.save(new Order(
                user,
                address,
                items,
                req.couponCode(),
                req.subtotal(),
                req.discount(),
                req.shipping(),
                req.total(),
                method,
                paymentStatus,
                "PROCESSING",
                req.razorpayOrderId(),
                req.razorpayPaymentId()
        ));
        saved.setInvoiceNumber(String.format("INV-ALT-%06d", saved.getId()));
        saved = orders.save(saved);

        // Automatically reduce product stock after confirmed order & log ledger
        final Long orderId = saved.getId();
        for (OrderItem item : items) {
            products.findById(item.getProductId()).ifPresent(p -> {
                p.decrementStock(item.getQty());
                products.save(p);
                ledger.save(new InventoryTransaction(
                        p.getId(),
                        p.getName(),
                        "ORDER_DEDUCTION",
                        -item.getQty(),
                        p.getStock(),
                        "Order #" + orderId,
                        user.getEmail()
                ));
            });
        }

        emailService.sendOrderConfirmationEmail(user.getEmail(), user.getName(), saved);

        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @PostMapping("/{id}/cancel")
    public OrderResponse cancel(Authentication authentication,
                                @PathVariable Long id,
                                @RequestBody(required = false) CancelOrderRequest req) {
        User user = getCurrentUser(authentication);
        Order order = orders.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        if ("DELIVERED".equalsIgnoreCase(order.getOrderStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Delivered orders cannot be cancelled");
        }
        if ("CANCELLED".equalsIgnoreCase(order.getOrderStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Order is already cancelled");
        }

        String reason = (req != null && req.reason() != null && !req.reason().isBlank())
                ? req.reason().trim()
                : "Cancelled by customer";
        order.cancel(reason);
        return toResponse(orders.save(order));
    }

    private User getCurrentUser(Authentication authentication) {
        return users.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private OrderResponse toResponse(Order o) {
        List<OrderItemDto> itemDtos = o.getItems().stream()
                .map(i -> new OrderItemDto(i.getProductId(), i.getProductName(), i.getPrice(), i.getQty()))
                .toList();
        Address a = o.getAddress();
        AddressResponse addressDto = new AddressResponse(
                a.getId(), a.getFullName(), a.getPhone(), a.getStreet(),
                a.getCity(), a.getState(), a.getPincode(), a.getLandmark(),
                a.getLatitude(), a.getLongitude()
        );
        return new OrderResponse(
                o.getId(),
                a.getId(),
                addressDto,
                itemDtos,
                o.getCouponCode(),
                o.getSubtotal(),
                o.getDiscount(),
                o.getShipping(),
                o.getTotal(),
                o.getPaymentMethod(),
                o.getPaymentStatus(),
                o.getOrderStatus(),
                o.getRazorpayOrderId(),
                o.getRazorpayPaymentId(),
                o.getInvoiceNumber(),
                o.getCancellationReason(),
                o.getTrackingNumber(),
                o.getReturnStatus(),
                o.getCancelledAt(),
                o.getCreatedAt()
        );
    }
}
