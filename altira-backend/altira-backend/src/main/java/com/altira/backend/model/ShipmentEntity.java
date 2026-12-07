package com.altira.backend.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "shipments")
public class ShipmentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long orderId;

    @Column(nullable = false, length = 100)
    private String courierName;

    @Column(nullable = false, length = 100)
    private String trackingNumber;

    @Column(length = 300)
    private String trackingUrl;

    @Column(nullable = false, length = 40)
    private String shipmentStatus = "LABEL_CREATED"; // LABEL_CREATED, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED

    private LocalDate estimatedDeliveryDate;

    @Column(length = 120)
    private String hubLocation;

    @Column(length = 255)
    private String eventDescription;

    @Column(nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    protected ShipmentEntity() {}

    public ShipmentEntity(Long orderId, String courierName, String trackingNumber, String trackingUrl,
                          String shipmentStatus, LocalDate estimatedDeliveryDate,
                          String hubLocation, String eventDescription) {
        this.orderId = orderId;
        this.courierName = courierName;
        this.trackingNumber = trackingNumber;
        this.trackingUrl = trackingUrl;
        this.shipmentStatus = shipmentStatus;
        this.estimatedDeliveryDate = estimatedDeliveryDate;
        this.hubLocation = hubLocation;
        this.eventDescription = eventDescription;
    }

    public Long getId() { return id; }
    public Long getOrderId() { return orderId; }
    public String getCourierName() { return courierName; }
    public String getTrackingNumber() { return trackingNumber; }
    public String getTrackingUrl() { return trackingUrl; }
    public String getShipmentStatus() { return shipmentStatus; }
    public LocalDate getEstimatedDeliveryDate() { return estimatedDeliveryDate; }
    public String getHubLocation() { return hubLocation; }
    public String getEventDescription() { return eventDescription; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void update(String courierName, String trackingNumber, String trackingUrl,
                       String shipmentStatus, LocalDate estimatedDeliveryDate,
                       String hubLocation, String eventDescription) {
        this.courierName = courierName;
        this.trackingNumber = trackingNumber;
        this.trackingUrl = trackingUrl;
        this.shipmentStatus = shipmentStatus;
        this.estimatedDeliveryDate = estimatedDeliveryDate;
        this.hubLocation = hubLocation;
        this.eventDescription = eventDescription;
        this.updatedAt = LocalDateTime.now();
    }
}
