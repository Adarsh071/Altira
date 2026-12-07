package com.altira.backend.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "holiday_exclusions")
public class HolidayEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate holidayDate;

    @Column(nullable = false, length = 120)
    private String name;

    protected HolidayEntity() {}

    public HolidayEntity(LocalDate holidayDate, String name) {
        this.holidayDate = holidayDate;
        this.name = name;
    }

    public Long getId() { return id; }
    public LocalDate getHolidayDate() { return holidayDate; }
    public String getName() { return name; }
}
