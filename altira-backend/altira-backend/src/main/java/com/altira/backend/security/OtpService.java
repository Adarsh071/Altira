package com.altira.backend.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);
    private static final long TTL_SECONDS = 600; // 10 minutes
    private final SecureRandom random = new SecureRandom();
    private final Map<String, OtpEntry> store = new ConcurrentHashMap<>();

    public String generateOtp(String key) {
        String normalized = key.trim().toLowerCase();
        String code = String.format("%06d", random.nextInt(1_000_000));
        store.put(normalized, new OtpEntry(code, Instant.now().plusSeconds(TTL_SECONDS)));
        log.info("Generated OTP for {} is: {}", normalized, code);
        return code;
    }

    public boolean verifyOnly(String key, String otp) {
        if (key == null || otp == null) return false;
        String normalized = key.trim().toLowerCase();
        OtpEntry entry = store.get(normalized);
        if (entry == null) return false;
        if (Instant.now().isAfter(entry.expiresAt())) {
            store.remove(normalized);
            return false;
        }
        return entry.code().equals(otp.trim());
    }

    public boolean verifyAndConsume(String key, String otp) {
        if (!verifyOnly(key, otp)) return false;
        store.remove(key.trim().toLowerCase());
        return true;
    }

    private record OtpEntry(String code, Instant expiresAt) {}
}
