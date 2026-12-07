package com.altira.backend.controller;

import com.altira.backend.model.Address;
import com.altira.backend.model.Order;
import com.altira.backend.model.User;
import com.altira.backend.repository.AddressRepository;
import com.altira.backend.repository.OrderRepository;
import com.altira.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@RestController
@RequestMapping("/api/admin/customers")
public class AdminCustomerController {

    private final UserRepository users;
    private final OrderRepository orders;
    private final AddressRepository addresses;

    public AdminCustomerController(UserRepository users, OrderRepository orders, AddressRepository addresses) {
        this.users = users;
        this.orders = orders;
        this.addresses = addresses;
    }

    public record StatusRequest(String status) {}

    @GetMapping
    public List<Map<String, Object>> list() {
        return users.findAll().stream()
                .filter(u -> "USER".equalsIgnoreCase(u.getRole()))
                .sorted(Comparator.comparing(User::getCreatedAt).reversed())
                .map(u -> {
                    List<Order> userOrders = orders.findByUserIdOrderByCreatedAtDesc(u.getId());
                    List<Address> userAddrs = addresses.findByUserIdAndArchivedFalseOrderByCreatedAtDesc(u.getId());
                    int totalSpent = userOrders.stream()
                            .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                            .mapToInt(Order::getTotal)
                            .sum();
                    String phone = (u.getPhone() != null && !u.getPhone().isBlank())
                            ? u.getPhone()
                            : (userAddrs.isEmpty() ? "" : userAddrs.get(0).getPhone());

                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", u.getId());
                    m.put("name", u.getName());
                    m.put("email", u.getEmail());
                    m.put("phone", phone);
                    m.put("status", u.getStatus());
                    m.put("orderCount", userOrders.size());
                    m.put("totalPurchases", totalSpent);
                    m.put("createdAt", u.getCreatedAt());
                    m.put("orders", userOrders.stream().map(o -> Map.of(
                            "id", o.getId(),
                            "total", o.getTotal(),
                            "orderStatus", o.getOrderStatus(),
                            "paymentStatus", o.getPaymentStatus(),
                            "createdAt", o.getCreatedAt()
                    )).toList());
                    return m;
                })
                .toList();
    }

    @PatchMapping("/{id}/status")
    public Map<String, Object> updateStatus(@PathVariable Long id, @RequestBody StatusRequest req) {
        User u = users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
        String next = req.status() != null ? req.status().trim().toUpperCase() : "ACTIVE";
        if (!List.of("ACTIVE", "BLOCKED").contains(next)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status");
        }
        u.setStatus(next);
        users.save(u);
        return Map.of("id", u.getId(), "status", u.getStatus());
    }
}
