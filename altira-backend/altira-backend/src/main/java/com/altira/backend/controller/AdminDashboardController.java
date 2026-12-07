package com.altira.backend.controller;

import com.altira.backend.model.Order;
import com.altira.backend.model.ProductEntity;
import com.altira.backend.repository.OrderRepository;
import com.altira.backend.repository.ProductRepository;
import com.altira.backend.repository.UserRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {

    private final OrderRepository orders;
    private final UserRepository users;
    private final ProductRepository products;

    public AdminDashboardController(OrderRepository orders, UserRepository users, ProductRepository products) {
        this.orders = orders;
        this.users = users;
        this.products = products;
    }

    @GetMapping
    public Map<String, Object> overview() {
        List<Order> allOrders = orders.findAll();
        List<ProductEntity> allProducts = products.findAll();
        LocalDate today = LocalDate.now();

        List<Order> nonCancelled = allOrders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                .toList();

        int totalSales = nonCancelled.stream().mapToInt(Order::getTotal).sum();
        int todayEarnings = nonCancelled.stream()
                .filter(o -> o.getCreatedAt().toLocalDate().equals(today))
                .mapToInt(Order::getTotal).sum();
        long todayOrders = allOrders.stream()
                .filter(o -> o.getCreatedAt().toLocalDate().equals(today)).count();

        LocalDate sevenDaysAgo = today.minusDays(6);
        int last7DaysEarnings = nonCancelled.stream()
                .filter(o -> !o.getCreatedAt().toLocalDate().isBefore(sevenDaysAgo))
                .mapToInt(Order::getTotal).sum();
        long last7DaysOrders = allOrders.stream()
                .filter(o -> !o.getCreatedAt().toLocalDate().isBefore(sevenDaysAgo)).count();

        int thisMonthEarnings = nonCancelled.stream()
                .filter(o -> o.getCreatedAt().getYear() == today.getYear()
                        && o.getCreatedAt().getMonth() == today.getMonth())
                .mapToInt(Order::getTotal).sum();
        long thisMonthOrders = allOrders.stream()
                .filter(o -> o.getCreatedAt().getYear() == today.getYear()
                        && o.getCreatedAt().getMonth() == today.getMonth())
                .count();

        int thisYearEarnings = nonCancelled.stream()
                .filter(o -> o.getCreatedAt().getYear() == today.getYear())
                .mapToInt(Order::getTotal).sum();
        long thisYearOrders = allOrders.stream()
                .filter(o -> o.getCreatedAt().getYear() == today.getYear()).count();

        long pendingOrders = allOrders.stream()
                .filter(o -> List.of("PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY")
                        .contains(o.getOrderStatus().toUpperCase()))
                .count();
        long completedOrders = allOrders.stream()
                .filter(o -> "DELIVERED".equalsIgnoreCase(o.getOrderStatus()))
                .count();
        long cancelledOrders = allOrders.stream()
                .filter(o -> "CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                .count();
        long returnsCount = allOrders.stream()
                .filter(o -> o.getReturnStatus() != null && !"NONE".equalsIgnoreCase(o.getReturnStatus()))
                .count();

        long totalCustomers = users.findAll().stream()
                .filter(u -> "USER".equalsIgnoreCase(u.getRole()))
                .count();

        List<ProductEntity> activeCatalog = allProducts.stream()
                .filter(p -> !"ARCHIVED".equalsIgnoreCase(p.getStatus()))
                .toList();

        List<ProductEntity> lowStockProducts = activeCatalog.stream()
                .filter(p -> p.getStock() <= p.getLowStockThreshold())
                .sorted(Comparator.comparingInt(ProductEntity::getStock))
                .toList();

        List<Map<String, Object>> recentOrders = allOrders.stream()
                .sorted(Comparator.comparing(Order::getCreatedAt).reversed())
                .limit(6)
                .map(o -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", o.getId());
                    m.put("customerName", o.getAddress() != null ? o.getAddress().getFullName() : "Customer");
                    m.put("total", o.getTotal());
                    m.put("paymentMethod", o.getPaymentMethod());
                    m.put("paymentStatus", o.getPaymentStatus());
                    m.put("orderStatus", o.getOrderStatus());
                    m.put("createdAt", o.getCreatedAt());
                    return m;
                })
                .toList();

        // Last 14 days sales chart
        List<Map<String, Object>> salesChart = new ArrayList<>();
        for (int i = 13; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            int daySales = nonCancelled.stream()
                    .filter(o -> o.getCreatedAt().toLocalDate().equals(day))
                    .mapToInt(Order::getTotal).sum();
            long dayOrders = allOrders.stream()
                    .filter(o -> o.getCreatedAt().toLocalDate().equals(day))
                    .count();
            salesChart.add(Map.of(
                    "date", day.toString().substring(5),
                    "sales", daySales,
                    "orders", dayOrders
            ));
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalSales", totalSales);
        result.put("todayEarnings", todayEarnings);
        result.put("todayOrders", todayOrders);
        result.put("last7DaysEarnings", last7DaysEarnings);
        result.put("last7DaysOrders", last7DaysOrders);
        result.put("thisMonthEarnings", thisMonthEarnings);
        result.put("thisMonthOrders", thisMonthOrders);
        result.put("thisYearEarnings", thisYearEarnings);
        result.put("thisYearOrders", thisYearOrders);
        result.put("totalOrders", allOrders.size());
        result.put("pendingOrders", pendingOrders);
        result.put("completedOrders", completedOrders);
        result.put("cancelledOrders", cancelledOrders);
        result.put("returnsCount", returnsCount);
        result.put("totalCustomers", totalCustomers);
        result.put("totalProducts", activeCatalog.size());
        result.put("activeProducts", activeCatalog.stream().filter(p -> "ACTIVE".equalsIgnoreCase(p.getStatus())).count());
        result.put("lowStockCount", lowStockProducts.size());
        result.put("lowStockProducts", lowStockProducts);
        result.put("recentOrders", recentOrders);
        result.put("salesChart", salesChart);
        return result;
    }
}
