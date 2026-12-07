package com.altira.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "pin_rules")
public class PinRuleEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 30)
    private String pinPattern;

    @Column(nullable = false, length = 30)
    private String zone; // LOCAL, SAME_STATE, OTHER_STATE, REMOTE, UNSERVICEABLE

    @Column(length = 100)
    private String courier;

    private int minDays = 2;
    private int maxDays = 5;
    private boolean serviceable = true;

    @Column(length = 200)
    private String notes;

    protected PinRuleEntity() {}

    public PinRuleEntity(String pinPattern, String zone, String courier,
                         int minDays, int maxDays, boolean serviceable, String notes) {
        this.pinPattern = pinPattern;
        this.zone = zone;
        this.courier = courier;
        this.minDays = minDays;
        this.maxDays = maxDays;
        this.serviceable = serviceable;
        this.notes = notes;
    }

    public Long getId() { return id; }
    public String getPinPattern() { return pinPattern; }
    public String getZone() { return zone; }
    public String getCourier() { return courier; }
    public int getMinDays() { return minDays; }
    public int getMaxDays() { return maxDays; }
    public boolean isServiceable() { return serviceable; }
    public String getNotes() { return notes; }
}
