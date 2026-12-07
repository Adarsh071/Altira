package com.altira.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "inventory_transactions")
public class InventoryTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String productId;

    @Column(nullable = false, length = 150)
    private String productName;

    @Column(nullable = false, length = 30)
    private String movementType; // STOCK_IN, STOCK_OUT, ADJUSTMENT, ORDER_DEDUCTION

    @Column(nullable = false)
    private int delta;

    @Column(nullable = false)
    private int stockAfter;

    @Column(length = 255)
    private String note;

    @Column(length = 120)
    private String actor;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected InventoryTransaction() {}

    public InventoryTransaction(String productId, String productName, String movementType,
                                int delta, int stockAfter, String note, String actor) {
        this.productId = productId;
        this.productName = productName;
        this.movementType = movementType;
        this.delta = delta;
        this.stockAfter = stockAfter;
        this.note = note;
        this.actor = actor;
    }

    public Long getId() { return id; }
    public String getProductId() { return productId; }
    public String getProductName() { return productName; }
    public String getMovementType() { return movementType; }
    public int getDelta() { return delta; }
    public int getStockAfter() { return stockAfter; }
    public String getNote() { return note; }
    public String getActor() { return actor; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
