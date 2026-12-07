package com.altira.backend.security;

import com.altira.backend.model.Order;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient http = HttpClient.newHttpClient();

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${brevo.api-key:}")
    private String brevoApiKey;

    public EmailService(@Autowired(required = false) JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public boolean isConfigured() {
        boolean hasBrevo = brevoApiKey != null && !brevoApiKey.isBlank()
                && fromEmail != null && !fromEmail.isBlank();
        boolean hasSmtp = mailSender != null
                && fromEmail != null && !fromEmail.isBlank()
                && mailPassword != null && !mailPassword.isBlank();
        return hasBrevo || hasSmtp;
    }

    public void sendOtpEmail(String toEmail, String otp, String purpose) {
        String subject = "Your Altira Verification Code: " + otp;
        String body = """
                Hello,

                Your 6-digit OTP for %s on Altira is: %s

                This code is valid for 10 minutes. Do not share this OTP with anyone.

                Warm regards,
                Altira Fragrances
                """.formatted(purpose, otp);

        sendMailAsync(toEmail, subject, body);
    }

    public void sendWelcomeEmail(String toEmail, String firstName) {
        String subject = "Welcome to Altira Fragrances!";
        String body = """
                Hi %s,

                Welcome to Altira! Your account has been verified and created successfully.

                Discover our signature Eau de Parfum collection, manage your wishlist, and enjoy seamless checkout.

                Warm regards,
                Team Altira
                """.formatted(firstName != null && !firstName.isBlank() ? firstName : "there");

        sendMailAsync(toEmail, subject, body);
    }

    public void sendOrderConfirmationEmail(String toEmail, String customerName, Order order) {
        if (toEmail == null || toEmail.isBlank()) return;
        String name = (customerName != null && !customerName.isBlank()) ? customerName : "Customer";
        String subject = "Order Confirmed #" + order.getId() + " — Altira Fragrances";
        StringBuilder itemsText = new StringBuilder();
        for (Order.OrderItem item : order.getItems()) {
            itemsText.append("  • ")
                    .append(item.getProductName())
                    .append(" x ")
                    .append(item.getQty())
                    .append(" — ₹")
                    .append(item.getPrice() * item.getQty())
                    .append("\n");
        }
        String body = """
                Hi %s,

                Thank you for shopping with Altira! Your order has been confirmed.

                Order ID: #%d
                Invoice No: %s
                Payment Method: %s (%s)
                %s
                Items Ordered:
                %s
                Total Amount: ₹%d

                We will notify you by email as soon as your order status updates.

                Warm regards,
                Team Altira
                """.formatted(
                name,
                order.getId(),
                order.getInvoiceNumber() != null ? order.getInvoiceNumber() : ("INV-ALT-" + order.getId()),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getRazorpayPaymentId() != null ? ("Transaction ID: " + order.getRazorpayPaymentId() + "\n") : "",
                itemsText.toString(),
                order.getTotal()
        );
        sendMailAsync(toEmail, subject, body);
    }

    public void sendOrderStatusEmail(String toEmail, String customerName, Order order) {
        if (toEmail == null || toEmail.isBlank()) return;
        String name = (customerName != null && !customerName.isBlank()) ? customerName : "Customer";
        String statusLabel = order.getOrderStatus().replace("_", " ");
        String subject = "Order #" + order.getId() + " Update: " + statusLabel + " — Altira";
        String trackingLine = (order.getTrackingNumber() != null && !order.getTrackingNumber().isBlank())
                ? "Tracking Number: " + order.getTrackingNumber() + "\n"
                : "";
        String body = """
                Hi %s,

                Your Altira order #%d status has been updated to: %s

                %sPayment Status: %s
                Total Amount: ₹%d

                You can view full order details and download your invoice from My Account on Altira.

                Warm regards,
                Team Altira
                """.formatted(
                name,
                order.getId(),
                statusLabel,
                trackingLine,
                order.getPaymentStatus(),
                order.getTotal()
        );
        sendMailAsync(toEmail, subject, body);
    }

    private void sendMailAsync(String toEmail, String subject, String body) {
        CompletableFuture.runAsync(() -> {
            try {
                sendMail(toEmail, subject, body);
            } catch (Exception e) {
                log.error("Failed to send async email to {}: {}", toEmail, e.getMessage(), e);
            }
        });
    }

    private String resolveBrevoKey() {
        String raw = brevoApiKey != null ? brevoApiKey.trim() : "";
        if (raw.startsWith("eyJ")) {
            try {
                String json = new String(Base64.getDecoder().decode(raw), StandardCharsets.UTF_8);
                String extracted = mapper.readTree(json).path("api_key").asText("");
                if (!extracted.isBlank()) return extracted.trim();
            } catch (Exception ignored) {}
        }
        return raw;
    }

    private void sendMail(String toEmail, String subject, String body) throws Exception {
        String cleanBrevo = resolveBrevoKey();
        String cleanFrom = fromEmail != null ? fromEmail.trim() : "";

        // Prefer Brevo HTTPS API on cloud hosts like Render where SMTP ports (587/465) are blocked
        if (!cleanBrevo.isEmpty() && !cleanFrom.isEmpty()) {
            String json = mapper.writeValueAsString(Map.of(
                    "sender", Map.of("name", "Altira Fragrances", "email", cleanFrom),
                    "to", List.of(Map.of("email", toEmail)),
                    "subject", subject,
                    "textContent", body
            ));
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.brevo.com/v3/smtp/email"))
                    .header("api-key", cleanBrevo)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException("Brevo API error (" + response.statusCode() + "): " + response.body());
            }
            log.info("Email sent via Brevo API to {} | Subject: {}", toEmail, subject);
            return;
        }

        if (mailSender == null || cleanFrom.isEmpty() || mailPassword == null || mailPassword.isBlank()) {
            log.warn("Email not configured. Simulated email to {} | Subject: {}", toEmail, subject);
            return;
        }
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setFrom(cleanFrom);
        msg.setTo(toEmail);
        msg.setSubject(subject);
        msg.setText(body);
        mailSender.send(msg);
        log.info("Email sent via SMTP to {} | Subject: {}", toEmail, subject);
    }
}
