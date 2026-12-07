package com.altira.backend.repository;

import com.altira.backend.model.Address;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AddressRepository extends JpaRepository<Address, Long> {
    List<Address> findByUserIdAndArchivedFalseOrderByCreatedAtDesc(Long userId);
    Optional<Address> findByIdAndUserId(Long id, Long userId);
}
