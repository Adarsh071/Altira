package com.altira.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "products")
public class ProductEntity {

    @Id
    @Column(length = 80)
    private String id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private int price;

    private Integer discountPrice;

    @Column(nullable = false, length = 30)
    private String size;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(nullable = false, length = 60)
    private String type = "Eau de Parfum";

    @Column(length = 200)
    private String notesTop;

    @Column(length = 200)
    private String notesHeart;

    @Column(length = 200)
    private String notesBase;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String imageUrl;

    @Column(length = 40)
    private String variant = "black-square";

    @Column(nullable = false)
    private int stock = 25;

    @Column(nullable = false)
    private int lowStockThreshold = 5;

    @Column(nullable = false)
    private boolean featured = false;

    @Column(nullable = false)
    private boolean bestSeller = false;

    @Column(nullable = false)
    private boolean newArrival = false;

    @Column(nullable = false, length = 30)
    private String status = "ACTIVE"; // ACTIVE, OUT_OF_STOCK, ARCHIVED

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected ProductEntity() {}

    public ProductEntity(String id, String name, String description, int price, Integer discountPrice,
                         String size, String category, String type, String notesTop, String notesHeart,
                         String notesBase, String imageUrl, String variant, int stock,
                         boolean featured, boolean bestSeller, boolean newArrival, String status) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.price = price;
        this.discountPrice = discountPrice;
        this.size = size;
        this.category = category;
        this.type = type != null ? type : "Eau de Parfum";
        this.notesTop = notesTop;
        this.notesHeart = notesHeart;
        this.notesBase = notesBase;
        this.imageUrl = imageUrl;
        this.variant = variant != null ? variant : "black-square";
        this.stock = stock;
        this.featured = featured;
        this.bestSeller = bestSeller;
        this.newArrival = newArrival;
        this.status = status != null ? status : (stock > 0 ? "ACTIVE" : "OUT_OF_STOCK");
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public int getPrice() { return price; }
    public Integer getDiscountPrice() { return discountPrice; }
    public String getSize() { return size; }
    public String getCategory() { return category; }
    public String getType() { return type; }
    public String getNotesTop() { return notesTop; }
    public String getNotesHeart() { return notesHeart; }
    public String getNotesBase() { return notesBase; }
    public String getImageUrl() { return imageUrl; }
    public String getVariant() { return variant; }
    public int getStock() { return stock; }
    public int getLowStockThreshold() { return lowStockThreshold; }
    public boolean isFeatured() { return featured; }
    public boolean isBestSeller() { return bestSeller; }
    public boolean isNewArrival() { return newArrival; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setPrice(int price) { this.price = price; }
    public void setDiscountPrice(Integer discountPrice) { this.discountPrice = discountPrice; }
    public void setSize(String size) { this.size = size; }
    public void setCategory(String category) { this.category = category; }
    public void setType(String type) { this.type = type; }
    public void setNotesTop(String notesTop) { this.notesTop = notesTop; }
    public void setNotesHeart(String notesHeart) { this.notesHeart = notesHeart; }
    public void setNotesBase(String notesBase) { this.notesBase = notesBase; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public void setVariant(String variant) { this.variant = variant; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public void setBestSeller(boolean bestSeller) { this.bestSeller = bestSeller; }
    public void setNewArrival(boolean newArrival) { this.newArrival = newArrival; }
    public void setStatus(String status) { this.status = status; }
    public void setLowStockThreshold(int lowStockThreshold) { this.lowStockThreshold = Math.max(0, lowStockThreshold); }

    public void setStock(int stock) {
        this.stock = Math.max(0, stock);
        if (!"ARCHIVED".equals(this.status)) {
            this.status = this.stock > 0 ? "ACTIVE" : "OUT_OF_STOCK";
        }
    }

    public void decrementStock(int qty) {
        setStock(this.stock - qty);
    }
}
