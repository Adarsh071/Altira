package com.altira.backend.controller;

import com.altira.backend.model.CouponEntity;
import com.altira.backend.repository.CouponRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin/coupons")
public class AdminCouponController {

    private final CouponRepository coupons;

    public AdminCouponController(CouponRepository coupons) {
        this.coupons = coupons;
    }

    public record CouponRequest(
            @NotBlank(message = "Coupon code is required") String code,
            @NotBlank String discountType,
            @Min(1) int discountValue,
            @Min(0) int minOrderAmount,
            LocalDate expiryDate,
            boolean firstOrderOnly,
            boolean active) {}

    @GetMapping
    public List<CouponEntity> list() {
        return coupons.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping
    public ResponseEntity<CouponEntity> create(@Valid @RequestBody CouponRequest req) {
        if (coupons.findByCodeIgnoreCase(req.code().trim()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Coupon code already exists");
        }
        CouponEntity saved = coupons.save(new CouponEntity(
                req.code().trim().toUpperCase(),
                req.discountType().trim().toUpperCase(),
                req.discountValue(),
                req.minOrderAmount(),
                req.expiryDate(),
                req.firstOrderOnly(),
                req.active()
        ));
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public CouponEntity update(@PathVariable Long id, @Valid @RequestBody CouponRequest req) {
        CouponEntity c = coupons.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Coupon not found"));
        c.setCode(req.code());
        c.setDiscountType(req.discountType().trim().toUpperCase());
        c.setDiscountValue(req.discountValue());
        c.setMinOrderAmount(req.minOrderAmount());
        c.setExpiryDate(req.expiryDate());
        c.setFirstOrderOnly(req.firstOrderOnly());
        c.setActive(req.active());
        return coupons.save(c);
    }

    @PatchMapping("/{id}/toggle")
    public CouponEntity toggle(@PathVariable Long id) {
        CouponEntity c = coupons.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Coupon not found"));
        c.setActive(!c.isActive());
        return coupons.save(c);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        coupons.deleteById(id);
    }
}
