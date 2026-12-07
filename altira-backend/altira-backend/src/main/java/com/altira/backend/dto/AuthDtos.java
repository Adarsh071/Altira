package com.altira.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public final class AuthDtos {

    private AuthDtos() {}

    public record SendOtpRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email")
            String email) {}

    public record VerifyOtpRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email")
            String email,

            @NotBlank(message = "OTP is required")
            @Pattern(regexp = "\\d{6}", message = "Enter a valid 6-digit OTP")
            String otp) {}

    public record RegisterRequest(
            @NotBlank(message = "First name is required")
            @Pattern(regexp = "^[A-Za-z\\s]{2,60}$", message = "First name must contain only alphabets and spaces")
            String firstName,

            @NotBlank(message = "Last name is required")
            @Pattern(regexp = "^[A-Za-z\\s]{1,60}$", message = "Last name must contain only alphabets and spaces")
            String lastName,

            @NotBlank(message = "Mobile number is required")
            @Pattern(regexp = "^\\d{10}$", message = "Mobile number must be exactly 10 digits")
            String phone,

            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email")
            String email,

            @NotBlank(message = "Password is required")
            @Pattern(
                regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,72}$",
                message = "Password must be at least 8 characters with uppercase, lowercase, digit, and special character"
            )
            String password,

            @NotBlank(message = "Email OTP is required")
            @Pattern(regexp = "\\d{6}", message = "Enter a valid 6-digit OTP")
            String otp) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email")
            String email,

            @NotBlank(message = "Password is required")
            String password) {}

    public record ResetPasswordRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email")
            String email,

            @NotBlank(message = "OTP is required")
            @Pattern(regexp = "\\d{6}", message = "Enter a valid 6-digit OTP")
            String otp,

            @NotBlank(message = "New password is required")
            @Pattern(
                regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,72}$",
                message = "Password must be at least 8 characters with uppercase, lowercase, digit, and special character"
            )
            String newPassword) {}

    public record UpdateProfileRequest(
            @NotBlank(message = "First name is required")
            @Pattern(regexp = "^[A-Za-z\\s]{2,60}$", message = "First name must contain only alphabets and spaces")
            String firstName,

            @NotBlank(message = "Last name is required")
            @Pattern(regexp = "^[A-Za-z\\s]{1,60}$", message = "Last name must contain only alphabets and spaces")
            String lastName,

            @NotBlank(message = "Mobile number is required")
            @Pattern(regexp = "^\\d{10}$", message = "Mobile number must be exactly 10 digits")
            String phone) {}

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required")
            String currentPassword,

            @NotBlank(message = "New password is required")
            @Pattern(
                regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,72}$",
                message = "New password must be at least 8 characters with uppercase, lowercase, digit, and special character"
            )
            String newPassword) {}

    public record UserResponse(
            Long id,
            String name,
            String firstName,
            String lastName,
            String phone,
            String email,
            String role,
            LocalDateTime createdAt) {}

    public record AuthResponse(String token, UserResponse user) {}
}
