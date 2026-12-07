package com.altira.backend.repository;

import com.altira.backend.model.RefundEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RefundRepository extends JpaRepository<RefundEntity, Long> {
    List<RefundEntity> findAllByOrderByProcessedAtDesc();
}
