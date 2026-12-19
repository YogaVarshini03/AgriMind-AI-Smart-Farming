package com.agrimind.controller;

import com.agrimind.dto.ApiDtos.IrrigationRequest;
import com.agrimind.entity.Farm;
import com.agrimind.entity.IrrigationRecord;
import com.agrimind.entity.User;
import com.agrimind.exception.ApiException;
import com.agrimind.repository.FarmRepository;
import com.agrimind.repository.IrrigationRecordRepository;
import com.agrimind.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/irrigation")
public class IrrigationController {
    private final CurrentUserService currentUser;
    private final IrrigationRecordRepository repo;
    private final FarmRepository farmRepo;

    public IrrigationController(CurrentUserService currentUser, IrrigationRecordRepository repo, FarmRepository farmRepo) {
        this.currentUser = currentUser;
        this.repo = repo;
        this.farmRepo = farmRepo;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<Map<String, Object>> list() {
        User u = currentUser.getCurrentUser();
        return repo.findByUserIdOrderByScheduledDateDesc(u.getId()).stream().map(this::toMap).toList();
    }

    @PostMapping
    public Map<String, Object> create(@Valid @RequestBody IrrigationRequest req) {
        User u = currentUser.getCurrentUser();
        IrrigationRecord r = new IrrigationRecord();
        r.setUser(u);
        if (req.farmId() != null) {
            Farm f = farmRepo.findByIdAndUserId(req.farmId(), u.getId()).orElse(null);
            r.setFarm(f);
        }
        r.setCropName(req.cropName());
        r.setIrrigationMethod(req.irrigationMethod());
        r.setSoilMoisturePercent(req.soilMoisturePercent());
        r.setWaterLiters(req.waterLiters());
        r.setDurationMinutes(req.durationMinutes());
        r.setStatus(req.status() != null && !req.status().isBlank() ? req.status() : "SCHEDULED");
        r.setScheduledDate(req.scheduledDate());
        r.setNotes(req.notes());
        r.setIsSimulatedSensor(req.isSimulatedSensor() == null || req.isSimulatedSensor());
        return toMap(repo.save(r));
    }

    @PatchMapping("/{id}/status")
    public Map<String, Object> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User u = currentUser.getCurrentUser();
        IrrigationRecord r = repo.findById(id)
                .filter(item -> item.getUser().getId().equals(u.getId()))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Irrigation record not found."));
        r.setStatus(body.getOrDefault("status", "COMPLETED"));
        return toMap(repo.save(r));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        User u = currentUser.getCurrentUser();
        IrrigationRecord r = repo.findById(id)
                .filter(item -> item.getUser().getId().equals(u.getId()))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Irrigation record not found."));
        repo.delete(r);
        return Map.of("deleted", true);
    }

    private Map<String, Object> toMap(IrrigationRecord r) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", r.getId());
        m.put("farmId", r.getFarm() != null ? r.getFarm().getId() : null);
        m.put("farmName", r.getFarm() != null ? r.getFarm().getName() : "General Field");
        m.put("cropName", r.getCropName());
        m.put("irrigationMethod", r.getIrrigationMethod());
        m.put("soilMoisturePercent", r.getSoilMoisturePercent());
        m.put("waterLiters", r.getWaterLiters());
        m.put("durationMinutes", r.getDurationMinutes());
        m.put("status", r.getStatus());
        m.put("scheduledDate", r.getScheduledDate().toString());
        m.put("notes", r.getNotes());
        m.put("isSimulatedSensor", r.getIsSimulatedSensor());
        return m;
    }
}
