package com.altira.backend.controller;

import com.altira.backend.model.ProductEntity;
import com.altira.backend.repository.ProductRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    private final ProductRepository products;

    public AdminProductController(ProductRepository products) {
        this.products = products;
    }

    public record ProductRequest(
            String id,
            @NotBlank(message = "Product name is required") String name,
            String description,
            @Min(1) int price,
            Integer discountPrice,
            @NotBlank String size,
            @NotBlank String category,
            String type,
            String notesTop,
            String notesHeart,
            String notesBase,
            String imageUrl,
            String variant,
            @Min(0) int stock,
            boolean featured,
            boolean bestSeller,
            boolean newArrival,
            String status) {}

    public record StockRequest(@Min(0) int stock) {}

    @GetMapping
    public List<ProductEntity> listAll() {
        return products.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping
    public ResponseEntity<ProductEntity> create(@Valid @RequestBody ProductRequest req) {
        String id = (req.id() != null && !req.id().isBlank())
                ? slugify(req.id())
                : slugify(req.name()) + "-" + (System.currentTimeMillis() % 10000);
        if (products.existsById(id)) {
            id = id + "-" + (System.currentTimeMillis() % 1000);
        }
        ProductEntity entity = new ProductEntity(
                id,
                req.name().trim(),
                req.description(),
                req.price(),
                req.discountPrice(),
                req.size(),
                req.category(),
                req.type(),
                req.notesTop(),
                req.notesHeart(),
                req.notesBase(),
                req.imageUrl(),
                req.variant(),
                req.stock(),
                req.featured(),
                req.bestSeller(),
                req.newArrival(),
                req.status()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(products.save(entity));
    }

    @PutMapping("/{id}")
    public ProductEntity update(@PathVariable String id, @Valid @RequestBody ProductRequest req) {
        ProductEntity p = products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setPrice(req.price());
        p.setDiscountPrice(req.discountPrice());
        p.setSize(req.size());
        p.setCategory(req.category());
        if (req.type() != null) p.setType(req.type());
        p.setNotesTop(req.notesTop());
        p.setNotesHeart(req.notesHeart());
        p.setNotesBase(req.notesBase());
        p.setImageUrl(req.imageUrl());
        if (req.variant() != null) p.setVariant(req.variant());
        p.setFeatured(req.featured());
        p.setBestSeller(req.bestSeller());
        p.setNewArrival(req.newArrival());
        if (req.status() != null) p.setStatus(req.status());
        p.setStock(req.stock());
        return products.save(p);
    }

    @PatchMapping("/{id}/stock")
    public ProductEntity updateStock(@PathVariable String id, @Valid @RequestBody StockRequest req) {
        ProductEntity p = products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        p.setStock(req.stock());
        return products.save(p);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> archiveOrDelete(@PathVariable String id,
                                               @RequestParam(defaultValue = "false") boolean hard) {
        ProductEntity p = products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        if (hard) {
            products.delete(p);
            return Map.of("status", "DELETED");
        }
        p.setStatus("ARCHIVED");
        products.save(p);
        return Map.of("status", "ARCHIVED");
    }

    private String slugify(String input) {
        return input.trim().toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
    }
}
