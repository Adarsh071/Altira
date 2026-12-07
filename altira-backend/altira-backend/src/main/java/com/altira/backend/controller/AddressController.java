package com.altira.backend.controller;

import com.altira.backend.dto.AddressDtos.AddressRequest;
import com.altira.backend.dto.AddressDtos.AddressResponse;
import com.altira.backend.model.Address;
import com.altira.backend.model.User;
import com.altira.backend.repository.AddressRepository;
import com.altira.backend.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
public class AddressController {

    private final AddressRepository addresses;
    private final UserRepository users;

    public AddressController(AddressRepository addresses, UserRepository users) {
        this.addresses = addresses;
        this.users = users;
    }

    @GetMapping
    public List<AddressResponse> list(Authentication authentication) {
        User user = getCurrentUser(authentication);
        return addresses.findByUserIdAndArchivedFalseOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PostMapping
    public ResponseEntity<AddressResponse> create(Authentication authentication,
                                                  @Valid @RequestBody AddressRequest req) {
        User user = getCurrentUser(authentication);
        Address saved = addresses.save(new Address(
                user,
                req.fullName().trim(),
                req.phone().trim(),
                req.street().trim(),
                req.city().trim(),
                req.state().trim(),
                req.pincode().trim(),
                req.landmark() != null ? req.landmark().trim() : null,
                req.latitude(),
                req.longitude()
        ));
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @PutMapping("/{id}")
    public AddressResponse update(Authentication authentication,
                                  @PathVariable Long id,
                                  @Valid @RequestBody AddressRequest req) {
        User user = getCurrentUser(authentication);
        Address address = addresses.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Address not found"));
        address.update(
                req.fullName().trim(),
                req.phone().trim(),
                req.street().trim(),
                req.city().trim(),
                req.state().trim(),
                req.pincode().trim(),
                req.landmark() != null ? req.landmark().trim() : null,
                req.latitude(),
                req.longitude()
        );
        return toResponse(addresses.save(address));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication authentication, @PathVariable Long id) {
        User user = getCurrentUser(authentication);
        Address address = addresses.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Address not found"));
        // Soft-delete so past orders referencing this address remain intact
        address.setArchived(true);
        addresses.save(address);
    }

    private User getCurrentUser(Authentication authentication) {
        return users.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private AddressResponse toResponse(Address a) {
        return new AddressResponse(
                a.getId(),
                a.getFullName(),
                a.getPhone(),
                a.getStreet(),
                a.getCity(),
                a.getState(),
                a.getPincode(),
                a.getLandmark(),
                a.getLatitude(),
                a.getLongitude()
        );
    }
}
