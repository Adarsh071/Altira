package com.altira.backend.repository;

import com.altira.backend.model.InventoryTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InventoryTransactionRepository extends JpaRepository<InventoryTransaction, Long> {
    List<InventoryTransaction> findTop50ByOrderByCreatedAtDesc();
}
