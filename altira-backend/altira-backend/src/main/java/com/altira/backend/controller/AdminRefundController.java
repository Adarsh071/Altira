package com.altira.backend.controller;

import com.altira.backend.model.Order;
import com.altira.backend.model.RefundEntity;
import com.altira.backend.repository.OrderRepository;
import com.altira.backend.repository.RefundRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/admin/refunds")
public class AdminRefundController {

    private final RefundRepository refunds;
    private final OrderRepository orders;

    public AdminRefundController(RefundRepository refunds, OrderRepository orders) {
        this.refunds = refunds;
        this.orders = orders;
    }

    public record CreateRefundRequest(
            @NotNull Long orderId,
            Integer amount,
            @NotBlank(message = "Refund reason is required") String reason) {}

    @GetMapping
    public List<RefundEntity> list() {
        return refunds.findAllByOrderByProcessedAtDesc();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RefundEntity initiate(@Valid @RequestBody CreateRefundRequest req) {
        Order o = orders.findById(req.orderId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        int refundAmt = (req.amount() != null && req.amount() > 0) ? Math.min(req.amount(), o.getTotal()) : o.getTotal();
        String providerId = o.getRazorpayPaymentId() != null
                ? "rfnd_" + o.getRazorpayPaymentId().replace("pay_", "")
                : "rfnd_manual_" + System.currentTimeMillis();

        o.setPaymentStatus("REFUNDED");
        if ("REQUESTED".equalsIgnoreCase(o.getReturnStatus()) || "APPROVED".equalsIgnoreCase(o.getReturnStatus())) {
            o.setReturnStatus("REFUNDED");
        }
        orders.save(o);

        return refunds.save(new RefundEntity(o.getId(), providerId, refundAmt, "PROCESSED", req.reason().trim()));
    }
}
