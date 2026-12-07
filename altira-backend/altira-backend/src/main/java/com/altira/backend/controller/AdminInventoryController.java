package com.altira.backend.controller;

import com.altira.backend.model.InventoryTransaction;
import com.altira.backend.model.ProductEntity;
import com.altira.backend.repository.InventoryTransactionRepository;
import com.altira.backend.repository.ProductRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/inventory")
public class AdminInventoryController {

    private final ProductRepository products;
    private final InventoryTransactionRepository ledger;

    public AdminInventoryController(ProductRepository products, InventoryTransactionRepository ledger) {
        this.products = products;
        this.ledger = ledger;
    }

    public record AdjustStockRequest(
            @NotBlank String productId,
            @NotBlank String movementType, // STOCK_IN, STOCK_OUT, ADJUSTMENT
            @Min(0) int quantity,
            Integer lowStockThreshold,
            String note) {}

    @GetMapping
    public Map<String, Object> overview() {
        return Map.of(
                "products", products.findAllByOrderByCreatedAtDesc(),
                "transactions", ledger.findTop50ByOrderByCreatedAtDesc()
        );
    }

    @PostMapping("/adjust")
    public Map<String, Object> adjust(Authentication authentication, @Valid @RequestBody AdjustStockRequest req) {
        ProductEntity p = products.findById(req.productId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        int before = p.getStock();
        int delta;
        String type = req.movementType().trim().toUpperCase();
        switch (type) {
            case "STOCK_IN" -> {
                p.setStock(before + req.quantity());
                delta = req.quantity();
            }
            case "STOCK_OUT" -> {
                p.setStock(Math.max(0, before - req.quantity()));
                delta = -(before - p.getStock());
            }
            case "ADJUSTMENT" -> {
                p.setStock(req.quantity());
                delta = p.getStock() - before;
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid movement type");
        }

        if (req.lowStockThreshold() != null) {
            p.setLowStockThreshold(req.lowStockThreshold());
        }
        products.save(p);

        InventoryTransaction tx = ledger.save(new InventoryTransaction(
                p.getId(),
                p.getName(),
                type,
                delta,
                p.getStock(),
                (req.note() != null && !req.note().isBlank()) ? req.note().trim() : "Manual stock update",
                authentication != null ? authentication.getName() : "admin"
        ));

        return Map.of("product", p, "transaction", tx);
    }
}
