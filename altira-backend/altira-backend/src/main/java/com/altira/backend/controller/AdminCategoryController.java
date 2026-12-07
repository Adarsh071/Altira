package com.altira.backend.controller;

import com.altira.backend.model.CategoryEntity;
import com.altira.backend.repository.CategoryRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/admin/categories")
public class AdminCategoryController {

    private final CategoryRepository repo;

    public AdminCategoryController(CategoryRepository repo) {
        this.repo = repo;
    }

    public record CategoryRequest(
            @NotBlank(message = "Category name is required") String name,
            String slug,
            String imageUrl,
            int displayOrder,
            String description,
            boolean active) {}

    @GetMapping
    public List<CategoryEntity> list() {
        return repo.findAllByOrderByDisplayOrderAscIdAsc();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryEntity create(@Valid @RequestBody CategoryRequest req) {
        String slug = (req.slug() != null && !req.slug().isBlank())
                ? slugify(req.slug())
                : slugify(req.name());
        return repo.save(new CategoryEntity(
                req.name().trim(),
                slug,
                req.imageUrl(),
                req.displayOrder(),
                req.description(),
                req.active()
        ));
    }

    @PutMapping("/{id}")
    public CategoryEntity update(@PathVariable Long id, @Valid @RequestBody CategoryRequest req) {
        CategoryEntity c = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
        c.setName(req.name().trim());
        c.setSlug((req.slug() != null && !req.slug().isBlank()) ? slugify(req.slug()) : slugify(req.name()));
        c.setImageUrl(req.imageUrl());
        c.setDisplayOrder(req.displayOrder());
        c.setDescription(req.description());
        c.setActive(req.active());
        return repo.save(c);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        repo.deleteById(id);
    }

    private String slugify(String s) {
        return s.trim().toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
    }
}
