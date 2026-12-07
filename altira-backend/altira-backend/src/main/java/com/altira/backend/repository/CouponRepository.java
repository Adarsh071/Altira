package com.altira.backend.repository;

import com.altira.backend.model.CouponEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CouponRepository extends JpaRepository<CouponEntity, Long> {
    List<CouponEntity> findAllByOrderByCreatedAtDesc();
    Optional<CouponEntity> findByCodeIgnoreCase(String code);
}
