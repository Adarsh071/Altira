package com.altira.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "site_config")
public class SiteConfigEntity {

    @Id
    private Long id = 1L;

    // Homepage Management
    @Column(length = 200)
    private String bannerHeading = "Signature Scents, Crafted to Linger";

    @Column(length = 400)
    private String bannerSubheading = "Discover small-batch Eau de Parfum crafted with rare botanicals and warm woods.";

    @Column(length = 60)
    private String bannerButtonText = "Shop Collection";

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String bannerImageUrl;

    @Column(length = 250)
    private String promoText = "Free shipping on orders above ₹999 • Use code ALTIRA10 for 10% off";

    @Column(length = 500)
    private String featuredProductIds = "noir-essence,blossom-dream,velvet-touch,pure-grace";

    @Column(length = 500)
    private String bestSellerProductIds = "noir-essence,midnight-oud,rose-whisper,amber-nights";

    @Column(length = 500)
    private String newArrivalProductIds = "ocean-breeze,velvet-touch,pure-grace";

    // Website Settings
    @Column(length = 100)
    private String brandName = "Altira";

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String logoUrl;

    @Column(length = 120)
    private String contactEmail = "support@altira.com";

    @Column(length = 30)
    private String contactPhone = "+91 98765 43210";

    private int shippingCharge = 99;
    private int freeShippingThreshold = 999;

    @Column(length = 2000)
    private String returnPolicy = "Easy 7-day returns on unopened fragrances in original packaging.";

    @Column(length = 2000)
    private String privacyPolicy = "We respect your privacy and encrypt all personal and payment information.";

    @Column(length = 2000)
    private String termsAndConditions = "All prices are inclusive of applicable taxes. Orders ship within 24–48 hours.";

    // Global Delivery Rules
    private int cutoffHourIst = 16;
    @Column(length = 100)
    private String defaultCourier = "BlueDart Insured Express";
    private boolean excludeWeekends = true;
    private int localMinDays = 1;
    private int localMaxDays = 3;
    private int sameStateMinDays = 2;
    private int sameStateMaxDays = 5;
    private int otherStateMinDays = 3;
    private int otherStateMaxDays = 7;
    private int remoteMinDays = 5;
    private int remoteMaxDays = 10;

    public SiteConfigEntity() {}

    public Long getId() { return id; }
    public String getBannerHeading() { return bannerHeading; }
    public String getBannerSubheading() { return bannerSubheading; }
    public String getBannerButtonText() { return bannerButtonText; }
    public String getBannerImageUrl() { return bannerImageUrl; }
    public String getPromoText() { return promoText; }
    public String getFeaturedProductIds() { return featuredProductIds; }
    public String getBestSellerProductIds() { return bestSellerProductIds; }
    public String getNewArrivalProductIds() { return newArrivalProductIds; }
    public String getBrandName() { return brandName; }
    public String getLogoUrl() { return logoUrl; }
    public String getContactEmail() { return contactEmail; }
    public String getContactPhone() { return contactPhone; }
    public int getShippingCharge() { return shippingCharge; }
    public int getFreeShippingThreshold() { return freeShippingThreshold; }
    public String getReturnPolicy() { return returnPolicy; }
    public String getPrivacyPolicy() { return privacyPolicy; }
    public String getTermsAndConditions() { return termsAndConditions; }
    public int getCutoffHourIst() { return cutoffHourIst; }
    public String getDefaultCourier() { return defaultCourier; }
    public boolean isExcludeWeekends() { return excludeWeekends; }
    public int getLocalMinDays() { return localMinDays; }
    public int getLocalMaxDays() { return localMaxDays; }
    public int getSameStateMinDays() { return sameStateMinDays; }
    public int getSameStateMaxDays() { return sameStateMaxDays; }
    public int getOtherStateMinDays() { return otherStateMinDays; }
    public int getOtherStateMaxDays() { return otherStateMaxDays; }
    public int getRemoteMinDays() { return remoteMinDays; }
    public int getRemoteMaxDays() { return remoteMaxDays; }

    public void setBannerHeading(String bannerHeading) { this.bannerHeading = bannerHeading; }
    public void setBannerSubheading(String bannerSubheading) { this.bannerSubheading = bannerSubheading; }
    public void setBannerButtonText(String bannerButtonText) { this.bannerButtonText = bannerButtonText; }
    public void setBannerImageUrl(String bannerImageUrl) { this.bannerImageUrl = bannerImageUrl; }
    public void setPromoText(String promoText) { this.promoText = promoText; }
    public void setFeaturedProductIds(String featuredProductIds) { this.featuredProductIds = featuredProductIds; }
    public void setBestSellerProductIds(String bestSellerProductIds) { this.bestSellerProductIds = bestSellerProductIds; }
    public void setNewArrivalProductIds(String newArrivalProductIds) { this.newArrivalProductIds = newArrivalProductIds; }
    public void setBrandName(String brandName) { this.brandName = brandName; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
    public void setShippingCharge(int shippingCharge) { this.shippingCharge = shippingCharge; }
    public void setFreeShippingThreshold(int freeShippingThreshold) { this.freeShippingThreshold = freeShippingThreshold; }
    public void setReturnPolicy(String returnPolicy) { this.returnPolicy = returnPolicy; }
    public void setPrivacyPolicy(String privacyPolicy) { this.privacyPolicy = privacyPolicy; }
    public void setTermsAndConditions(String termsAndConditions) { this.termsAndConditions = termsAndConditions; }
    public void setCutoffHourIst(int cutoffHourIst) { this.cutoffHourIst = cutoffHourIst; }
    public void setDefaultCourier(String defaultCourier) { this.defaultCourier = defaultCourier; }
    public void setExcludeWeekends(boolean excludeWeekends) { this.excludeWeekends = excludeWeekends; }
    public void setLocalMinDays(int localMinDays) { this.localMinDays = localMinDays; }
    public void setLocalMaxDays(int localMaxDays) { this.localMaxDays = localMaxDays; }
    public void setSameStateMinDays(int sameStateMinDays) { this.sameStateMinDays = sameStateMinDays; }
    public void setSameStateMaxDays(int sameStateMaxDays) { this.sameStateMaxDays = sameStateMaxDays; }
    public void setOtherStateMinDays(int otherStateMinDays) { this.otherStateMinDays = otherStateMinDays; }
    public void setOtherStateMaxDays(int otherStateMaxDays) { this.otherStateMaxDays = otherStateMaxDays; }
    public void setRemoteMinDays(int remoteMinDays) { this.remoteMinDays = remoteMinDays; }
    public void setRemoteMaxDays(int remoteMaxDays) { this.remoteMaxDays = remoteMaxDays; }
}
