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

        List<ProductEntity> catalog = List.of(
                // ---- Men (12) ----
                p("noir-essence", "Noir Essence", "A deep, dark and magnetic fragrance for evenings that matter.", 2499, "100ml", "men", "Eau de Parfum", "Bergamot, Black Pepper", "Oud, Leather, Cedarwood", "Amber, Musk, Vetiver", "black-square", 24, true, true, false),
                p("midnight-oud", "Midnight Oud", "Rich and resinous, made for after-dark with saffron and oud.", 2799, "100ml", "men", "Eau de Parfum", "Saffron, Cinnamon", "Oud, Rose", "Patchouli, Incense, Amber", "black-square", 15, false, true, false),
                p("ocean-breeze", "Ocean Breeze", "Fresh, airy and bright sea salt and grapefruit fragrance.", 1999, "100ml", "men", "Eau de Parfum", "Grapefruit, Sea Salt", "Green Leaves, Sage", "Driftwood, White Musk", "clear-silver", 28, false, false, true),
                p("cedar-smoke", "Cedar Smoke", "Dry, woody and slightly smoky with juniper, cedar and vetiver.", 2699, "100ml", "men", "Eau de Parfum", "Juniper, Black Pepper", "Cedar, Birch Tar", "Vetiver, Oakmoss", "black-square", 18, false, false, false),
                p("royal-vetiver", "Royal Vetiver", "Clean, confident and refined grapefruit and vetiver scent.", 2599, "100ml", "men", "Eau de Parfum", "Grapefruit, Pink Pepper", "Vetiver, Geranium", "Tonka Bean, Cedar", "black-square", 20, false, false, false),
                p("iron-leather", "Iron Leather", "Dark, bold and unapologetic leather, saffron and amber.", 2899, "100ml", "men", "Eau de Parfum", "Bergamot, Juniper", "Leather, Saffron", "Suede, Amber", "black-cyl", 14, false, false, false),
                p("arctic-sport", "Arctic Sport", "Cool, energetic and light mint, lime and ambroxan.", 1899, "100ml", "men", "Eau de Parfum", "Mint, Lime", "Lavender, Sage", "Ambroxan, Musk", "clear-silver", 22, false, false, true),
                p("tobacco-gold", "Tobacco Gold", "Warm, sweet and smooth tobacco leaf, honey and vanilla.", 2999, "100ml", "men", "Eau de Parfum", "Cinnamon, Bergamot", "Tobacco Leaf, Honey", "Vanilla, Cedar", "black-square", 16, false, false, false),
                p("obsidian-musk", "Obsidian Musk", "Crisp black pepper and cardamom over deep black musk.", 2699, "100ml", "men", "Eau de Parfum", "Black Pepper, Cardamom", "Clary Sage, Geranium", "Black Musk, Cedarwood", "black-cyl", 19, false, false, true),
                p("imperial-oud", "Imperial Oud", "Regal agarwood blended with saffron, rosewood and labdanum.", 3299, "100ml", "men", "Eau de Parfum", "Saffron, Nutmeg", "Agarwood, Rosewood", "Labdanum, Amber", "black-square", 12, true, false, false),
                p("cobalt-cedar", "Cobalt Cedar", "Fresh aquatic accord lifted with blue cypress and Atlas cedar.", 2199, "100ml", "men", "Eau de Parfum", "Grapefruit, Marine Mist", "Blue Cypress, Lavender", "Atlas Cedar, White Musk", "clear-silver", 25, false, false, false),
                p("leather-reserve", "Leather Reserve", "Tailored Italian leather softened with violet leaf and tonka.", 2899, "100ml", "men", "Eau de Parfum", "Thyme, Bergamot", "Italian Leather, Violet Leaf", "Tonka Bean, Birch", "black-cyl", 17, false, false, false),

                // ---- Women (12) ----
                p("blossom-dream", "Blossom Dream", "Soft, luminous and quietly romantic floral Eau de Parfum.", 2499, "100ml", "women", "Eau de Parfum", "Pear, Mandarin", "Jasmine, Peony, Lily", "Sandalwood, White Musk", "clear-faceted", 18, true, true, false),
                p("pure-grace", "Pure Grace", "Clean, elegant and effortless citrus and white tea scent.", 2499, "100ml", "women", "Eau de Parfum", "Lemon, Neroli", "White Tea, Lotus", "Cedar, Ambrette", "clear-silver", 15, true, false, true),
                p("rose-whisper", "Rose Whisper", "A soft, modern rose with raspberry and pink pepper.", 2299, "100ml", "women", "Eau de Parfum", "Raspberry, Pink Pepper", "Damask Rose, Peony", "Blonde Woods, Musk", "clear-faceted", 12, false, true, false),
                p("jasmine-veil", "Jasmine Veil", "Delicate night-blooming jasmine wrapped in orange blossom.", 2399, "100ml", "women", "Eau de Parfum", "Bergamot, Orange Blossom", "Jasmine Sambac, Tuberose", "Vanilla, Musk", "clear-faceted", 20, false, false, false),
                p("peony-silk", "Peony Silk", "Light, silky and fresh lychee, peony and white musk.", 2199, "100ml", "women", "Eau de Parfum", "Lychee, Bergamot", "Peony, Magnolia", "White Musk, Cedar", "clear-faceted", 22, false, false, false),
                p("velvet-orchid", "Velvet Orchid", "Deep floral black currant and plum with orchid and vanilla.", 2699, "100ml", "women", "Eau de Parfum", "Black Currant, Pink Pepper", "Orchid, Plum", "Vanilla, Patchouli", "clear-silver", 16, false, false, false),
                p("golden-iris", "Golden Iris", "Powdery, elegant mandarin, iris and warm sandalwood.", 2799, "100ml", "women", "Eau de Parfum", "Mandarin, Aldehydes", "Iris, Ylang Ylang", "Sandalwood, Amber", "clear-faceted", 14, false, false, false),
                p("cherry-blush", "Cherry Blush", "Playful cherry and almond paired with rose and tonka.", 2099, "100ml", "women", "Eau de Parfum", "Cherry, Almond", "Rose, Heliotrope", "Tonka Bean, Musk", "clear-silver", 24, false, false, true),
                p("silk-gardenia", "Silk Gardenia", "Lush white gardenia petals draped in creamy tuberose.", 2499, "100ml", "women", "Eau de Parfum", "Pear Blossom, Mandarin", "Gardenia, Tuberose", "Cashmere Wood, Musk", "clear-faceted", 18, false, false, true),
                p("champagne-rose", "Champagne Rose", "Sparkling pink champagne and Turkish rose over white amber.", 2599, "100ml", "women", "Eau de Parfum", "Pink Champagne, Peach", "Turkish Rose, Peony", "Benzoin, White Amber", "clear-silver", 15, false, false, false),
                p("amber-flora", "Amber Flora", "Radiant orange blossom and honeyed jasmine on golden amber.", 2699, "100ml", "women", "Eau de Parfum", "Blood Orange, Neroli", "Orange Blossom, Jasmine", "Golden Amber, Vanilla", "clear-faceted", 19, false, false, false),
                p("pearl-lotus", "Pearl Lotus", "Serene water lotus and green pear finished with sandalwood.", 1999, "100ml", "women", "Eau de Parfum", "Green Pear, Dewy Lemon", "Water Lotus, White Tea", "White Sandalwood, Musk", "clear-silver", 21, false, false, false),

                // ---- Unisex (12) ----
                p("velvet-touch", "Velvet Touch", "Smooth, warm and unisex fragrance with vanilla and tonka bean.", 2499, "100ml", "unisex", "Eau de Parfum", "Cardamom, Pink Pepper", "Iris, Violet Leaf", "Vanilla, Tonka Bean, Musk", "black-cyl", 18, true, false, true),
                p("amber-nights", "Amber Nights", "Warm, golden and enveloping spiced orange and amber.", 2599, "100ml", "unisex", "Eau de Parfum", "Orange, Nutmeg", "Labdanum, Benzoin", "Vanilla, Amber, Sandalwood", "black-cyl", 16, false, true, false),
                p("santal-noir", "Santal Noir", "Creamy Mysore-style sandalwood with cardamom and coffee.", 2999, "100ml", "unisex", "Eau de Parfum", "Cardamom, Coffee", "Sandalwood, Iris", "Leather, Cashmeran", "black-cyl", 14, false, false, false),
                p("citrus-bloom", "Citrus Bloom", "Sparkling lemon and mandarin with neroli and clean musk.", 1899, "100ml", "unisex", "Eau de Parfum", "Lemon, Mandarin", "Neroli, Freesia", "Cedar, Musk", "clear-silver", 26, false, false, false),
                p("white-tea-musk", "White Tea Musk", "Calm, clean and skin-like tea leaves, pear and musk.", 2199, "100ml", "unisex", "Eau de Parfum", "Pear, Bergamot", "White Tea, Jasmine", "Musk, Cedar", "clear-silver", 22, false, false, false),
                p("smoked-vanilla", "Smoked Vanilla", "Cozy vanilla bean layered over incense and dry woods.", 2599, "100ml", "unisex", "Eau de Parfum", "Cardamom, Pink Pepper", "Incense, Tonka Bean", "Vanilla, Guaiac Wood", "black-cyl", 15, false, false, false),
                p("fig-cedar", "Fig Cedar", "Green, creamy fig leaf and coconut milk with cedarwood.", 2399, "100ml", "unisex", "Eau de Parfum", "Fig Leaf, Green Notes", "Fig, Coconut Milk", "Cedarwood, Sandalwood", "clear-faceted", 20, false, false, false),
                p("saffron-dusk", "Saffron Dusk", "Spiced saffron and rose with amberwood and oud.", 2899, "100ml", "unisex", "Eau de Parfum", "Saffron, Cardamom", "Rose, Jasmine", "Amberwood, Oud", "black-square", 14, false, false, false),
                p("bergamot-mist", "Bergamot Mist", "Crisp Calabrian bergamot and petitgrain over vetiver.", 1999, "100ml", "unisex", "Eau de Parfum", "Calabrian Bergamot, Lime", "Petitgrain, Neroli", "Vetiver, Oakmoss", "clear-silver", 24, false, false, true),
                p("cashmere-oud", "Cashmere Oud", "Soft cashmere woods wrapped around warm oud and plum.", 2999, "100ml", "unisex", "Eau de Parfum", "Plum, Pink Pepper", "Cashmere Wood, Oud", "Amber, Sandalwood", "black-cyl", 13, false, false, true),
                p("neroli-woods", "Neroli Woods", "Sunlit Mediterranean neroli balanced with dry cedar.", 2299, "100ml", "unisex", "Eau de Parfum", "Neroli, Mandarin", "Orange Leaf, Lavender", "Cedar, White Musk", "clear-faceted", 21, false, false, false),
                p("velvet-amber", "Velvet Amber", "Rich resinous amber and tonka bean with cinnamon bark.", 2799, "100ml", "unisex", "Eau de Parfum", "Cinnamon, Bergamot", "Labdanum, Benzoin", "Amber, Tonka Bean", "black-square", 17, false, false, false),

                // ---- Gift Sets (12) ----
                p("signature-trio", "The Signature Trio", "Three of our most loved fragrances in one black gift box, ready to give.", 3999, "3 × 30ml", "gift-sets", "Gift Set", "3 × 30ml: Noir Essence, Blossom Dream, Velvet Touch", "Black rigid box with ribbon", "Birthdays", "gift", 20, true, false, false),
                p("his-and-hers", "His and Hers Set", "A matching pair for two. One fragrance for him and one for her.", 4999, "2 × 50ml", "gift-sets", "Gift Set", "2 × 50ml: Noir Essence, Blossom Dream", "Ivory gift box", "Anniversaries", "gift-light", 16, false, false, false),
                p("discovery-set", "Discovery Set", "Five travel sprays so you can find your signature scent.", 1999, "5 × 10ml", "gift-sets", "Gift Set", "5 × 10ml travel sprays", "Black sleeve box", "Trying new scents", "gift", 30, false, false, false),
                p("travel-duo", "Travel Duo", "Two pocket-size sprays in a pouch. Easy to carry and gift.", 1499, "2 × 20ml", "gift-sets", "Gift Set", "2 × 20ml travel sprays and a pouch", "Ivory box", "Trips, Colleagues", "gift-light", 28, false, false, false),
                p("luxe-oud-box", "Luxe Oud Gift Box", "Our deep oud fragrance in full size, with a mini to carry.", 4499, "100ml + 10ml", "gift-sets", "Gift Set", "100ml Midnight Oud and a 10ml mini", "Black rigid box with gold foil", "Festivals, Weddings", "gift", 14, false, false, false),
                p("bloom-gift-box", "Bloom Gift Box", "A soft floral fragrance and matching body mist, wrapped for gifting.", 3499, "100ml + 50ml", "gift-sets", "Gift Set", "100ml Blossom Dream and a 50ml body mist", "Ivory box with ribbon", "Birthdays, Mother's Day", "gift-light", 18, false, false, false),
                p("wedding-collection", "Wedding Collection", "Three elegant fragrances in a keepsake box, made for the big day.", 5999, "3 × 50ml", "gift-sets", "Gift Set", "3 × 50ml: Jasmine Veil, Golden Iris, Saffron Dusk", "Keepsake box with card", "Weddings", "gift", 12, false, false, false),
                p("festive-miniatures", "Festive Miniatures", "Four miniature bottles in a festive sleeve for any celebration.", 2499, "4 × 15ml", "gift-sets", "Gift Set", "4 × 15ml miniatures", "Festive sleeve box", "Festivals", "gift-light", 25, false, false, false),
                p("royal-collector-box", "Royal Collector Box", "Four signature 50ml Eau de Parfums in our flagship collector trunk.", 6999, "4 × 50ml", "gift-sets", "Gift Set", "4 × 50ml: Noir Essence, Imperial Oud, Golden Iris, Amber Nights", "Obsidian collector box", "Milestone Gifts", "gift", 10, false, false, true),
                p("evening-elixir-duo", "Evening Elixir Duo", "Two rich after-dark scents curated for formal evenings.", 4299, "2 × 50ml", "gift-sets", "Gift Set", "2 × 50ml: Midnight Oud, Smoked Vanilla", "Ivory & gold box", "Anniversaries", "gift-light", 15, false, false, true),
                p("floral-atelier-set", "Floral Atelier Set", "Three delicate floral creations crafted for spring mornings.", 3799, "3 × 30ml", "gift-sets", "Gift Set", "3 × 30ml: Rose Whisper, Peony Silk, Silk Gardenia", "Black ribbon gift box", "Birthdays, Bridal", "gift", 18, false, false, false),
                p("everyday-essentials", "Everyday Essentials Kit", "Three fresh, versatile daily scents for work and travel.", 2999, "3 × 30ml", "gift-sets", "Gift Set", "3 × 30ml: Pure Grace, Ocean Breeze, White Tea Musk", "Minimal ivory box", "Daily Wear, Gifting", "gift-light", 22, false, false, false)
        );

        for (ProductEntity item : catalog) {
            if (!products.existsById(item.getId())) {
                products.save(item);
            }
        }
    }

    private static ProductEntity p(String id, String name, String desc, int price, String size,
                                   String category, String type, String top, String heart, String base,
                                   String variant, int stock, boolean featured, boolean bestSeller, boolean newArrival) {
        return new ProductEntity(id, name, desc, price, null, size, category, type,
                top, heart, base, null, variant, stock, featured, bestSeller, newArrival, "ACTIVE");
    }
}
