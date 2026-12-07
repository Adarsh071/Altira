package com.altira.backend.controller;

import com.altira.backend.model.User;
import com.altira.backend.model.WishlistItem;
import com.altira.backend.repository.UserRepository;
import com.altira.backend.repository.WishlistRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistRepository wishlist;
    private final UserRepository users;

    public WishlistController(WishlistRepository wishlist, UserRepository users) {
        this.wishlist = wishlist;
        this.users = users;
    }

    @GetMapping
    public List<String> list(Authentication authentication) {
        User user = getCurrentUser(authentication);
        return wishlist.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(WishlistItem::getProductId)
                .toList();
    }

    @PostMapping("/{productId}")
    public Map<String, Object> toggle(Authentication authentication, @PathVariable String productId) {
        User user = getCurrentUser(authentication);
        var existing = wishlist.findByUserIdAndProductId(user.getId(), productId);
        boolean added;
        if (existing.isPresent()) {
            wishlist.delete(existing.get());
            added = false;
        } else {
            wishlist.save(new WishlistItem(user, productId));
            added = true;
        }
        return Map.of("productId", productId, "wishlisted", added);
    }

    @PostMapping("/sync")
    public List<String> sync(Authentication authentication, @RequestBody List<String> productIds) {
        User user = getCurrentUser(authentication);
        if (productIds != null) {
            for (String pid : productIds) {
                if (pid != null && !pid.isBlank()
                        && wishlist.findByUserIdAndProductId(user.getId(), pid).isEmpty()) {
                    wishlist.save(new WishlistItem(user, pid));
                }
            }
        }
        return list(authentication);
    }

    @DeleteMapping("/{productId}")
    @Transactional
    public void remove(Authentication authentication, @PathVariable String productId) {
        User user = getCurrentUser(authentication);
        wishlist.deleteByUserIdAndProductId(user.getId(), productId);
    }

    @DeleteMapping
    @Transactional
    public void clear(Authentication authentication) {
        User user = getCurrentUser(authentication);
        wishlist.deleteByUserId(user.getId());
    }

    private User getCurrentUser(Authentication authentication) {
        return users.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}
