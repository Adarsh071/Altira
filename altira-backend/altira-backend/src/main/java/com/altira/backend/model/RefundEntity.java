package com.altira.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "refunds")
public class RefundEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long orderId;

    @Column(length = 100)
    private String providerRefundId;

    @Column(nullable = false)
    private int amount;

    @Column(nullable = false, length = 30)
    private String status = "PROCESSED";

    @Column(length = 255)
    private String reason;

    @Column(nullable = false, updatable = false)
    private LocalDateTime processedAt = LocalDateTime.now();

    protected RefundEntity() {}

    public RefundEntity(Long orderId, String providerRefundId, int amount, String status, String reason) {
        this.orderId = orderId;
        this.providerRefundId = providerRefundId;
        this.amount = amount;
        this.status = status;
        this.reason = reason;
    }

    public Long getId() { return id; }
    public Long getOrderId() { return orderId; }
    public String getProviderRefundId() { return providerRefundId; }
    public int getAmount() { return amount; }
    public String getStatus() { return status; }
    public String getReason() { return reason; }
    public LocalDateTime getProcessedAt() { return processedAt; }
}
