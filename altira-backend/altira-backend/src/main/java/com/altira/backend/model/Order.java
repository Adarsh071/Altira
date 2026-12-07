package com.altira.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "address_id", nullable = false)
    private Address address;

    @ElementCollection
    @CollectionTable(name = "order_items", joinColumns = @JoinColumn(name = "order_id"))
    @OrderColumn(name = "item_index")
    private List<OrderItem> items = new ArrayList<>();

    @Column(length = 50)
    private String couponCode;

    @Column(nullable = false)
    private int subtotal;

    @Column(nullable = false)
    private int discount;

    @Column(nullable = false)
    private int shipping;

    @Column(nullable = false)
    private int total;

    @Column(nullable = false, length = 30)
    private String paymentMethod;

    @Column(nullable = false, length = 30)
    private String paymentStatus;

    @Column(nullable = false, length = 30)
    private String orderStatus;

    @Column(length = 100)
    private String razorpayOrderId;

    @Column(length = 100)
    private String razorpayPaymentId;

    @Column(length = 50)
    private String invoiceNumber;

    @Column(length = 255)
    private String cancellationReason;

    @Column(length = 100)
    private String trackingNumber;

    @Column(length = 30)
    private String returnStatus = "NONE"; // NONE, REQUESTED, APPROVED, REFUNDED

    private LocalDateTime cancelledAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected Order() {}

    public Order(User user, Address address, List<OrderItem> items, String couponCode,
                 int subtotal, int discount, int shipping, int total,
                 String paymentMethod, String paymentStatus, String orderStatus,
                 String razorpayOrderId, String razorpayPaymentId) {
        this.user = user;
        this.address = address;
        if (items != null) {
            this.items.addAll(items);
        }
        this.couponCode = couponCode;
        this.subtotal = subtotal;
        this.discount = discount;
        this.shipping = shipping;
        this.total = total;
        this.paymentMethod = paymentMethod;
        this.paymentStatus = paymentStatus;
        this.orderStatus = orderStatus;
        this.razorpayOrderId = razorpayOrderId;
        this.razorpayPaymentId = razorpayPaymentId;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Address getAddress() { return address; }
    public List<OrderItem> getItems() { return items; }
    public String getCouponCode() { return couponCode; }
    public int getSubtotal() { return subtotal; }
    public int getDiscount() { return discount; }
    public int getShipping() { return shipping; }
    public int getTotal() { return total; }
    public String getPaymentMethod() { return paymentMethod; }
    public String getPaymentStatus() { return paymentStatus; }
    public String getOrderStatus() { return orderStatus; }
    public String getRazorpayOrderId() { return razorpayOrderId; }
    public String getRazorpayPaymentId() { return razorpayPaymentId; }
    public String getInvoiceNumber() { return invoiceNumber; }
    public String getCancellationReason() { return cancellationReason; }
    public String getTrackingNumber() { return trackingNumber; }
    public String getReturnStatus() { return returnStatus; }
    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setInvoiceNumber(String invoiceNumber) {
        this.invoiceNumber = invoiceNumber;
    }

    public void setOrderStatus(String orderStatus) {
        this.orderStatus = orderStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public void setTrackingNumber(String trackingNumber) {
        this.trackingNumber = trackingNumber;
    }

    public void setReturnStatus(String returnStatus) {
        this.returnStatus = returnStatus;
    }

    public void cancel(String reason) {
        this.orderStatus = "CANCELLED";
        this.cancellationReason = reason;
        this.cancelledAt = LocalDateTime.now();
        if ("PAID".equalsIgnoreCase(this.paymentStatus)) {
            this.paymentStatus = "REFUND_INITIATED";
        }
    }

    @Embeddable
    public static class OrderItem {
        @Column(nullable = false, length = 80)
        private String productId;

        @Column(nullable = false, length = 150)
        private String productName;

        @Column(nullable = false)
        private int price;

        @Column(nullable = false)
        private int qty;

        protected OrderItem() {}

        public OrderItem(String productId, String productName, int price, int qty) {
            this.productId = productId;
            this.productName = productName;
            this.price = price;
            this.qty = qty;
        }

        public String getProductId() { return productId; }
        public String getProductName() { return productName; }
        public int getPrice() { return price; }
        public int getQty() { return qty; }
    }
}
