package com.altira.backend.controller;

import com.altira.backend.model.SiteConfigEntity;
import com.altira.backend.repository.SiteConfigRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/site-config")
public class AdminSiteConfigController {

    private final SiteConfigRepository repo;

    public AdminSiteConfigController(SiteConfigRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public SiteConfigEntity get() {
        return repo.findById(1L).orElseGet(() -> repo.save(new SiteConfigEntity()));
    }

    @PutMapping
    public SiteConfigEntity update(@RequestBody SiteConfigEntity req) {
        SiteConfigEntity cfg = repo.findById(1L).orElseGet(SiteConfigEntity::new);
        cfg.setBannerHeading(req.getBannerHeading());
        cfg.setBannerSubheading(req.getBannerSubheading());
        cfg.setBannerButtonText(req.getBannerButtonText());
        cfg.setBannerImageUrl(req.getBannerImageUrl());
        cfg.setPromoText(req.getPromoText());
        cfg.setFeaturedProductIds(req.getFeaturedProductIds());
        cfg.setBestSellerProductIds(req.getBestSellerProductIds());
        cfg.setNewArrivalProductIds(req.getNewArrivalProductIds());
        cfg.setBrandName(req.getBrandName());
        cfg.setLogoUrl(req.getLogoUrl());
        cfg.setContactEmail(req.getContactEmail());
        cfg.setContactPhone(req.getContactPhone());
        cfg.setShippingCharge(req.getShippingCharge());
        cfg.setFreeShippingThreshold(req.getFreeShippingThreshold());
        cfg.setReturnPolicy(req.getReturnPolicy());
        cfg.setPrivacyPolicy(req.getPrivacyPolicy());
        cfg.setTermsAndConditions(req.getTermsAndConditions());
        return repo.save(cfg);
    }
}
