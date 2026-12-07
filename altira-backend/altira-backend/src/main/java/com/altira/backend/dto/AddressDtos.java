package com.altira.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AddressDtos {

    private AddressDtos() {}

    public record AddressRequest(
            @NotBlank(message = "Full name is required")
            @Pattern(regexp = "^[A-Za-z\\s]+$", message = "Full name must contain only alphabets and spaces")
            @Size(max = 100)
            String fullName,

            @NotBlank(message = "Mobile number is required")
            @Pattern(regexp = "^\\d{10}$", message = "Mobile number must be exactly 10 digits")
            String phone,

            @NotBlank(message = "Street address is required")
            @Size(max = 255)
            String street,

            @NotBlank(message = "City is required")
            @Size(max = 100)
            String city,

            @NotBlank(message = "State is required")
            @Size(max = 100)
            String state,

            @NotBlank(message = "Pincode is required")
            @Pattern(regexp = "^\\d{6}$", message = "Pincode must be exactly 6 digits")
            String pincode,

            @Size(max = 150)
            String landmark,

            Double latitude,
            Double longitude) {}

    public record AddressResponse(
            Long id,
            String fullName,
            String phone,
            String street,
            String city,
            String state,
            String pincode,
            String landmark,
            Double latitude,
            Double longitude) {}
}
