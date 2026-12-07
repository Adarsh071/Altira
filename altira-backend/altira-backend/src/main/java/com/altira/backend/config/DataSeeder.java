package com.altira.backend.config;

import com.altira.backend.model.*;
import com.altira.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final ProductRepository products;
    private final CouponRepository coupons;
    private final SiteConfigRepository siteConfig;
    private final CategoryRepository categories;
    private final PinRuleRepository pinRules;
    private final HolidayRepository holidays;

    public DataSeeder(UserRepository users, PasswordEncoder encoder, ProductRepository products,
                      CouponRepository coupons, SiteConfigRepository siteConfig,
                      CategoryRepository categories, PinRuleRepository pinRules, HolidayRepository holidays) {
        this.users = users;
        this.encoder = encoder;
        this.products = products;
        this.coupons = coupons;
        this.siteConfig = siteConfig;
        this.categories = categories;
        this.pinRules = pinRules;
        this.holidays = holidays;
    }

    @Override
    public void run(String... args) {
        if (!users.existsByEmail("admin@altira.com")) {
            users.save(new User("Altira Admin", "admin@altira.com", encoder.encode("Admin@123"), "ADMIN"));
        }

        if (siteConfig.count() == 0) {
            siteConfig.save(new SiteConfigEntity());
        }

        if (categories.count() == 0) {
            categories.saveAll(List.of(
                    new CategoryEntity("Men's Perfumes", "men", null, 1, "Bold, woody, and magnetic fragrances crafted for men.", true),
                    new CategoryEntity("Women's Perfumes", "women", null, 2, "Luminous floral and warm amber creations for women.", true),
                    new CategoryEntity("Unisex Perfumes", "unisex", null, 3, "Balanced signature scents designed for everyone.", true),
                    new CategoryEntity("Gift Sets", "gift-sets", null, 4, "Curated luxury perfume discovery and gift boxes.", true)
            ));
        }

        if (pinRules.count() == 0) {
            pinRules.saveAll(List.of(
                    new PinRuleEntity("400001", "LOCAL", "BlueDart Insured Express", 1, 2, true, "Mumbai Atelier Metro"),
                    new PinRuleEntity("560001", "OTHER_STATE", "BlueDart Insured Express", 2, 4, true, "Bengaluru Metro"),
                    new PinRuleEntity("110001", "OTHER_STATE", "BlueDart Insured Express", 3, 5, true, "Delhi NCR"),
                    new PinRuleEntity("79*", "REMOTE", "BlueDart Insured Air", 5, 9, true, "North-East Region")
            ));
        }

        if (holidays.count() == 0) {
            holidays.saveAll(List.of(
                    new HolidayEntity(LocalDate.of(2026, 1, 26), "Republic Day"),
                    new HolidayEntity(LocalDate.of(2026, 8, 15), "Independence Day"),
                    new HolidayEntity(LocalDate.of(2026, 10, 2), "Gandhi Jayanti"),
                    new HolidayEntity(LocalDate.of(2026, 12, 25), "Christmas Day")
            ));
        }

        if (coupons.count() == 0) {
            coupons.saveAll(List.of(
                    new CouponEntity("ALTIRA10", "PERCENTAGE", 10, 999, LocalDate.now().plusMonths(6), false, true),
                    new CouponEntity("WELCOME200", "FIXED", 200, 1499, LocalDate.now().plusMonths(6), true, true),
                    new CouponEntity("LUXURY15", "PERCENTAGE", 15, 2999, LocalDate.now().plusMonths(3), false, true)
            ));
        }

        if (products.count() == 0) {
            products.saveAll(List.of(
                    new ProductEntity("noir-essence", "Noir Essence",
                            "A deep, dark and magnetic fragrance for evenings that matter.",
                            2499, 2199, "100ml", "men", "Eau de Parfum",
                            "Bergamot, Black Pepper", "Oud, Leather, Cedarwood", "Amber, Musk, Vetiver",
                            null, "black-square", 24, true, true, false, "ACTIVE"),
                    new ProductEntity("blossom-dream", "Blossom Dream",
                            "Soft, luminous and quietly romantic floral Eau de Parfum.",
                            2499, null, "100ml", "women", "Eau de Parfum",
                            "Pear, Mandarin", "Jasmine, Peony, Lily", "Sandalwood, White Musk",
                            null, "clear-faceted", 18, true, true, false, "ACTIVE"),
                    new ProductEntity("velvet-touch", "Velvet Touch",
                            "Smooth, warm and unisex fragrance with vanilla and tonka bean.",
                            2499, null, "100ml", "unisex", "Eau de Parfum",
                            "Cardamom, Pink Pepper", "Iris, Violet Leaf", "Vanilla, Tonka Bean, Musk",
                            null, "black-cyl", 4, true, false, true, "ACTIVE"),
                    new ProductEntity("pure-grace", "Pure Grace",
                            "Clean, elegant and effortless citrus and white tea scent.",
                            2499, null, "50ml", "women", "Eau de Parfum",
                            "Lemon, Neroli", "White Tea, Lotus", "Cedar, Ambrette",
                            null, "clear-silver", 15, true, false, true, "ACTIVE"),
                    new ProductEntity("midnight-oud", "Midnight Oud",
                            "Rich and resinous, made for after-dark with saffron and oud.",
                            2799, 2499, "100ml", "men", "Eau de Parfum",
                            "Saffron, Cinnamon", "Oud, Rose", "Patchouli, Incense, Amber",
                            null, "black-square", 3, false, true, false, "ACTIVE"),
                    new ProductEntity("rose-whisper", "Rose Whisper",
                            "A soft, modern rose with raspberry and pink pepper.",
                            2299, null, "50ml", "women", "Eau de Parfum",
                            "Raspberry, Pink Pepper", "Damask Rose, Peony", "Blonde Woods, Musk",
                            null, "clear-faceted", 12, false, true, false, "ACTIVE"),
                    new ProductEntity("amber-nights", "Amber Nights",
                            "Warm, golden and enveloping spiced orange and amber.",
                            2599, null, "100ml", "unisex", "Eau de Parfum",
                            "Orange, Nutmeg", "Labdanum, Benzoin", "Vanilla, Amber, Sandalwood",
                            null, "black-cyl", 0, false, true, false, "OUT_OF_STOCK"),
                    new ProductEntity("ocean-breeze", "Ocean Breeze",
                            "Fresh, airy and bright sea salt and grapefruit fragrance.",
                            1999, 1799, "30ml", "unisex", "Eau de Parfum",
                            "Grapefruit, Sea Salt", "Green Leaves, Sage", "Driftwood, White Musk",
                            null, "clear-silver", 28, false, false, true, "ACTIVE")
            ));
        }
    }
}
