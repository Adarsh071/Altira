package com.altira.backend.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "coupons")
public class CouponEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String code;

    @Column(nullable = false, length = 20)
    private String discountType; // PERCENTAGE, FIXED

    @Column(nullable = false)
    private int discountValue;

    @Column(nullable = false)
    private int minOrderAmount = 0;

    private LocalDate expiryDate;

    @Column(nullable = false)
    private boolean firstOrderOnly = false;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected CouponEntity() {}

    public CouponEntity(String code, String discountType, int discountValue,
                        int minOrderAmount, LocalDate expiryDate, boolean firstOrderOnly, boolean active) {
        this.code = code.trim().toUpperCase();
        this.discountType = discountType;
        this.discountValue = discountValue;
        this.minOrderAmount = minOrderAmount;
        this.expiryDate = expiryDate;
        this.firstOrderOnly = firstOrderOnly;
        this.active = active;
    }

    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getDiscountType() { return discountType; }
    public int getDiscountValue() { return discountValue; }
    public int getMinOrderAmount() { return minOrderAmount; }
    public LocalDate getExpiryDate() { return expiryDate; }
    public boolean isFirstOrderOnly() { return firstOrderOnly; }
    public boolean isActive() { return active; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setCode(String code) { this.code = code.trim().toUpperCase(); }
    public void setDiscountType(String discountType) { this.discountType = discountType; }
    public void setDiscountValue(int discountValue) { this.discountValue = discountValue; }
    public void setMinOrderAmount(int minOrderAmount) { this.minOrderAmount = minOrderAmount; }
    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }
    public void setFirstOrderOnly(boolean firstOrderOnly) { this.firstOrderOnly = firstOrderOnly; }
    public void setActive(boolean active) { this.active = active; }
}
