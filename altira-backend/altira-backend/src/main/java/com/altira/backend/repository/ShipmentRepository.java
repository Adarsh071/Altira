package com.altira.backend.repository;

import com.altira.backend.model.ShipmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ShipmentRepository extends JpaRepository<ShipmentEntity, Long> {
    List<ShipmentEntity> findAllByOrderByUpdatedAtDesc();
    Optional<ShipmentEntity> findByOrderId(Long orderId);
}
