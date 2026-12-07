package com.altira.backend.repository;

import com.altira.backend.model.CategoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CategoryRepository extends JpaRepository<CategoryEntity, Long> {
    List<CategoryEntity> findAllByOrderByDisplayOrderAscIdAsc();
}
