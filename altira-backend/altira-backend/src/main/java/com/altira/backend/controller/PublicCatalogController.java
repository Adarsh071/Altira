package com.altira.backend.controller;

import com.altira.backend.model.CouponEntity;
import com.altira.backend.model.ProductEntity;
import com.altira.backend.model.SiteConfigEntity;
import com.altira.backend.repository.CouponRepository;
import com.altira.backend.repository.ProductRepository;
import com.altira.backend.repository.SiteConfigRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
public class PublicCatalogController {

    private final ProductRepository products;
    private final SiteConfigRepository siteConfig;
    private final CouponRepository coupons;

    public PublicCatalogController(ProductRepository products, SiteConfigRepository siteConfig, CouponRepository coupons) {
        this.products = products;
        this.siteConfig = siteConfig;
        this.coupons = coupons;
    }

    @GetMapping("/products")
    public List<ProductEntity> products() {
        return products.findAllByOrderByCreatedAtDesc().stream()
                .filter(p -> !"ARCHIVED".equalsIgnoreCase(p.getStatus()))
                .toList();
    }

    @GetMapping("/site-config")
    public SiteConfigEntity siteConfig() {
        return siteConfig.findById(1L).orElseGet(SiteConfigEntity::new);
    }

    @GetMapping("/coupons")
    public List<CouponEntity> coupons() {
        LocalDate today = LocalDate.now();
        return coupons.findAllByOrderByCreatedAtDesc().stream()
                .filter(CouponEntity::isActive)
                .filter(c -> c.getExpiryDate() == null || !c.getExpiryDate().isBefore(today))
                .toList();
    }
}
