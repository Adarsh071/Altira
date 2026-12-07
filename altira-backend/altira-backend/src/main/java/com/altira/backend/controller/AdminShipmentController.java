package com.altira.backend.controller;

import com.altira.backend.model.Order;
import com.altira.backend.model.ShipmentEntity;
import com.altira.backend.repository.OrderRepository;
import com.altira.backend.repository.ShipmentRepository;
import com.altira.backend.security.EmailService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin/shipments")
public class AdminShipmentController {

    private final ShipmentRepository shipments;
    private final OrderRepository orders;
    private final EmailService emailService;

    public AdminShipmentController(ShipmentRepository shipments, OrderRepository orders, EmailService emailService) {
        this.shipments = shipments;
        this.orders = orders;
        this.emailService = emailService;
    }

    public record ShipmentRequest(
            @NotNull Long orderId,
            @NotBlank String courierName,
            @NotBlank String trackingNumber,
            String trackingUrl,
            @NotBlank String shipmentStatus,
            LocalDate estimatedDeliveryDate,
            String hubLocation,
            String eventDescription) {}

    @GetMapping
    public List<ShipmentEntity> list() {
        return shipments.findAllByOrderByUpdatedAtDesc();
    }

    @PostMapping
    public ShipmentEntity upsert(@Valid @RequestBody ShipmentRequest req) {
        Order order = orders.findById(req.orderId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        String status = req.shipmentStatus().trim().toUpperCase();
        ShipmentEntity shipment = shipments.findByOrderId(req.orderId())
                .map(existing -> {
                    existing.update(req.courierName().trim(), req.trackingNumber().trim(), req.trackingUrl(),
                            status, req.estimatedDeliveryDate(), req.hubLocation(), req.eventDescription());
                    return existing;
                })
                .orElseGet(() -> new ShipmentEntity(
                        req.orderId(), req.courierName().trim(), req.trackingNumber().trim(), req.trackingUrl(),
                        status, req.estimatedDeliveryDate(), req.hubLocation(), req.eventDescription()
                ));

        String prevStatus = order.getOrderStatus();
        order.setTrackingNumber(req.trackingNumber().trim());
        switch (status) {
            case "IN_TRANSIT" -> order.setOrderStatus("SHIPPED");
            case "OUT_FOR_DELIVERY" -> order.setOrderStatus("OUT_FOR_DELIVERY");
            case "DELIVERED" -> order.setOrderStatus("DELIVERED");
            default -> {}
        }
        orders.save(order);
        if (!order.getOrderStatus().equalsIgnoreCase(prevStatus) && order.getUser() != null) {
            emailService.sendOrderStatusEmail(order.getUser().getEmail(), order.getUser().getName(), order);
        }

        return shipments.save(shipment);
    }
}
