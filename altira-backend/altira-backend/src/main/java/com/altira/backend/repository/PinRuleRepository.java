package com.altira.backend.repository;

import com.altira.backend.model.PinRuleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PinRuleRepository extends JpaRepository<PinRuleEntity, Long> {
    List<PinRuleEntity> findAllByOrderByIdDesc();
}
