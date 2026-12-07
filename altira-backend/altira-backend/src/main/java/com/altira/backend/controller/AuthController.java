package com.altira.backend.controller;

import com.altira.backend.dto.AuthDtos.AuthResponse;
import com.altira.backend.dto.AuthDtos.ChangePasswordRequest;
import com.altira.backend.dto.AuthDtos.LoginRequest;
import com.altira.backend.dto.AuthDtos.RegisterRequest;
import com.altira.backend.dto.AuthDtos.ResetPasswordRequest;
import com.altira.backend.dto.AuthDtos.SendOtpRequest;
import com.altira.backend.dto.AuthDtos.UpdateProfileRequest;
import com.altira.backend.dto.AuthDtos.UserResponse;
import com.altira.backend.dto.AuthDtos.VerifyOtpRequest;
import com.altira.backend.model.User;
import com.altira.backend.repository.UserRepository;
import com.altira.backend.security.EmailService;
import com.altira.backend.security.JwtService;
import com.altira.backend.security.OtpService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final OtpService otpService;
    private final EmailService emailService;

    public AuthController(UserRepository users, PasswordEncoder encoder, JwtService jwt,
                          OtpService otpService, EmailService emailService) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
        this.otpService = otpService;
        this.emailService = emailService;
    }

    @PostMapping("/send-otp")
    public Map<String, Object> sendOtp(@Valid @RequestBody SendOtpRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        String code = otpService.generateOtp("signup:" + email);
        emailService.sendOtpEmail(email, code, "creating your account");

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("message", "OTP sent to " + email);
        res.put("emailSent", emailService.isConfigured());
        if (!emailService.isConfigured()) {
            res.put("devOtp", code);
        }
        return res;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        if (!otpService.verifyAndConsume("signup:" + email, req.otp())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP");
        }

        String firstName = req.firstName().trim();
        String lastName = req.lastName().trim();
        String phone = req.phone().trim();

        User user = users.save(new User(firstName, lastName, phone, email, encoder.encode(req.password())));

        // Send Welcome Email after successful verification & account creation
        try {
            emailService.sendWelcomeEmail(email, firstName);
        } catch (Exception ignored) {
            // Do not fail registration if welcome email delivery has a transient error
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(toAuthResponse(user));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        User user = users.findByEmail(email)
                .filter(u -> encoder.matches(req.password(), u.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        if ("BLOCKED".equalsIgnoreCase(user.getStatus())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Your account has been suspended");
        }
        return toAuthResponse(user);
    }

    @PostMapping("/forgot-password/send-otp")
    public Map<String, Object> forgotPasswordSendOtp(@Valid @RequestBody SendOtpRequest req) {
        String email = req.email().trim().toLowerCase();
        if (!users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No account found with this email");
        }
        String code = otpService.generateOtp("reset:" + email);
        emailService.sendOtpEmail(email, code, "resetting your password");

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("message", "Password reset OTP sent to " + email);
        res.put("emailSent", emailService.isConfigured());
        if (!emailService.isConfigured()) {
            res.put("devOtp", code);
        }
        return res;
    }

    @PostMapping("/forgot-password/verify-otp")
    public Map<String, Object> forgotPasswordVerifyOtp(@Valid @RequestBody VerifyOtpRequest req) {
        String email = req.email().trim().toLowerCase();
        if (!otpService.verifyOnly("reset:" + email, req.otp())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP");
        }
        return Map.of("verified", true, "message", "OTP verified. You can now set a new password.");
    }

    @PostMapping("/forgot-password/reset")
    public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        String email = req.email().trim().toLowerCase();
        User user = users.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No account found with this email"));
        if (!otpService.verifyAndConsume("reset:" + email, req.otp())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP");
        }
        user.setPasswordHash(encoder.encode(req.newPassword()));
        users.save(user);
        return Map.of("message", "Password reset successful. Please sign in with your new password.");
    }

    /** Token se current user ki details (React isse login status check karega). */
    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        User user = users.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        return toUserResponse(user);
    }

    @PutMapping("/profile")
    public UserResponse updateProfile(Authentication authentication,
                                      @Valid @RequestBody UpdateProfileRequest req) {
        User user = users.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        user.updateProfile(req.firstName().trim(), req.lastName().trim(), req.phone().trim());
        return toUserResponse(users.save(user));
    }

    @PutMapping("/change-password")
    public Map<String, String> changePassword(Authentication authentication,
                                              @Valid @RequestBody ChangePasswordRequest req) {
        User user = users.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        if (!encoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        if (encoder.matches(req.newPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must be different from current password");
        }
        user.setPasswordHash(encoder.encode(req.newPassword()));
        users.save(user);
        return Map.of("message", "Password updated successfully.");
    }

    private UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
        );
    }

    private AuthResponse toAuthResponse(User user) {
        return new AuthResponse(jwt.generateToken(user.getEmail()), toUserResponse(user));
    }
}
