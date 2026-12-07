package com.altira.backend.controller;

import com.altira.backend.model.HolidayEntity;
import com.altira.backend.model.PinRuleEntity;
import com.altira.backend.model.SiteConfigEntity;
import com.altira.backend.repository.HolidayRepository;
import com.altira.backend.repository.PinRuleRepository;
import com.altira.backend.repository.SiteConfigRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/delivery")
public class AdminDeliveryController {

    private final SiteConfigRepository siteConfig;
    private final PinRuleRepository pinRules;
    private final HolidayRepository holidays;

    public AdminDeliveryController(SiteConfigRepository siteConfig, PinRuleRepository pinRules, HolidayRepository holidays) {
        this.siteConfig = siteConfig;
        this.pinRules = pinRules;
        this.holidays = holidays;
    }

    public record PinRuleRequest(
            @NotBlank String pinPattern,
            @NotBlank String zone,
            String courier,
            int minDays,
            int maxDays,
            boolean serviceable,
            String notes) {}

    public record HolidayRequest(@NotNull LocalDate holidayDate, @NotBlank String name) {}

    @GetMapping
    public Map<String, Object> getAll() {
        SiteConfigEntity cfg = siteConfig.findById(1L).orElseGet(() -> siteConfig.save(new SiteConfigEntity()));
        return Map.of(
                "rules", cfg,
                "pinRules", pinRules.findAllByOrderByIdDesc(),
                "holidays", holidays.findAllByOrderByHolidayDateAsc()
        );
    }

    @PutMapping("/rules")
    public SiteConfigEntity updateGlobalRules(@RequestBody SiteConfigEntity req) {
        SiteConfigEntity cfg = siteConfig.findById(1L).orElseGet(SiteConfigEntity::new);
        cfg.setCutoffHourIst(req.getCutoffHourIst());
        cfg.setDefaultCourier(req.getDefaultCourier());
        cfg.setExcludeWeekends(req.isExcludeWeekends());
        cfg.setLocalMinDays(req.getLocalMinDays());
        cfg.setLocalMaxDays(req.getLocalMaxDays());
        cfg.setSameStateMinDays(req.getSameStateMinDays());
        cfg.setSameStateMaxDays(req.getSameStateMaxDays());
        cfg.setOtherStateMinDays(req.getOtherStateMinDays());
        cfg.setOtherStateMaxDays(req.getOtherStateMaxDays());
        cfg.setRemoteMinDays(req.getRemoteMinDays());
        cfg.setRemoteMaxDays(req.getRemoteMaxDays());
        return siteConfig.save(cfg);
    }

    @PostMapping("/pins")
    @ResponseStatus(HttpStatus.CREATED)
    public PinRuleEntity addPinRule(@Valid @RequestBody PinRuleRequest req) {
        return pinRules.save(new PinRuleEntity(
                req.pinPattern().trim(),
                req.zone().trim().toUpperCase(),
                req.courier(),
                req.minDays(),
                req.maxDays(),
                req.serviceable(),
                req.notes()
        ));
    }

    @DeleteMapping("/pins/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePinRule(@PathVariable Long id) {
        pinRules.deleteById(id);
    }

    @PostMapping("/holidays")
    @ResponseStatus(HttpStatus.CREATED)
    public HolidayEntity addHoliday(@Valid @RequestBody HolidayRequest req) {
        return holidays.save(new HolidayEntity(req.holidayDate(), req.name().trim()));
    }

    @DeleteMapping("/holidays/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteHoliday(@PathVariable Long id) {
        holidays.deleteById(id);
    }
}
