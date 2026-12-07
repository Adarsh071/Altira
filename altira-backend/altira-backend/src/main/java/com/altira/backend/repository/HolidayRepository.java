package com.altira.backend.repository;

import com.altira.backend.model.HolidayEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HolidayRepository extends JpaRepository<HolidayEntity, Long> {
    List<HolidayEntity> findAllByOrderByHolidayDateAsc();
}
