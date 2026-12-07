package com.altira.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "wishlist_items",
    uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "product_id"})
)
public class WishlistItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "product_id", nullable = false, length = 80)
    private String productId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected WishlistItem() {}

    public WishlistItem(User user, String productId) {
        this.user = user;
        this.productId = productId;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public String getProductId() { return productId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
