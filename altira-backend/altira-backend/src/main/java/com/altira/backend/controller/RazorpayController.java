package com.altira.backend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments/razorpay")
public class RazorpayController {

    private static final Logger log = LoggerFactory.getLogger(RazorpayController.class);

    @Value("${razorpay.key-id:}")
    private String keyId;

    @Value("${razorpay.key-secret:}")
    private String keySecret;

    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient http = HttpClient.newHttpClient();

    public record CreateRazorpayOrderRequest(@Min(1) int amount) {}

    public record VerifyRazorpayRequest(
            @NotBlank String razorpayOrderId,
            @NotBlank String razorpayPaymentId,
            @NotBlank String razorpaySignature) {}

    @PostMapping("/order")
    public Map<String, Object> createOrder(@Valid @RequestBody CreateRazorpayOrderRequest req) {
        long amountPaise = req.amount() * 100L;
        String cleanKeyId = keyId != null ? keyId.trim() : "";
        String cleanKeySecret = keySecret != null ? keySecret.trim() : "";

        // If Razorpay keys are not configured yet, run in test/demo mode so checkout can still be tested
        if (cleanKeyId.isEmpty() || cleanKeySecret.isEmpty()) {
            String demoOrderId = "order_demo_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
            return Map.of(
                    "testMode", true,
                    "keyId", "",
                    "razorpayOrderId", demoOrderId,
                    "amountPaise", amountPaise,
                    "currency", "INR"
            );
        }

        try {
            String body = mapper.writeValueAsString(Map.of(
                    "amount", amountPaise,
                    "currency", "INR",
                    "receipt", "rcpt_" + System.currentTimeMillis()
            ));
            String auth = Base64.getEncoder().encodeToString((cleanKeyId + ":" + cleanKeySecret).getBytes(StandardCharsets.UTF_8));
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.razorpay.com/v1/orders"))
                    .header("Authorization", "Basic " + auth)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();

            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("Razorpay /v1/orders failed ({}): {}", response.statusCode(), response.body());
                String reason = "Razorpay order creation failed (" + response.statusCode() + ")";
                try {
                    JsonNode errJson = mapper.readTree(response.body());
                    String desc = errJson.path("error").path("description").asText("");
                    if (!desc.isBlank()) reason = "Razorpay: " + desc;
                } catch (Exception ignored) {}
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, reason);
            }
            JsonNode json = mapper.readTree(response.body());
            return Map.of(
                    "testMode", false,
                    "keyId", cleanKeyId,
                    "razorpayOrderId", json.get("id").asText(),
                    "amountPaise", amountPaise,
                    "currency", "INR"
            );
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            log.error("Razorpay connection error", e);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Unable to connect to Razorpay: " + e.getMessage());
        }
    }

    @PostMapping("/verify")
    public Map<String, Object> verify(@Valid @RequestBody VerifyRazorpayRequest req) {
        String cleanKeySecret = keySecret != null ? keySecret.trim() : "";
        if (cleanKeySecret.isEmpty()) {
            return Map.of("verified", true, "testMode", true);
        }
        try {
            String payload = req.razorpayOrderId() + "|" + req.razorpayPaymentId();
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(cleanKeySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            String expected = HexFormat.of().formatHex(digest);
            if (!expected.equals(req.razorpaySignature())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid Razorpay payment signature");
            }
            return Map.of("verified", true, "testMode", false);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Signature verification failed");
        }
    }
}
