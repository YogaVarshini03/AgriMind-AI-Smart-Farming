package com.agrimind.controller;

import com.agrimind.dto.ApiDtos.CropRequest;
import com.agrimind.dto.ApiDtos.FarmRequest;
import com.agrimind.entity.Crop;
import com.agrimind.entity.Farm;
import com.agrimind.entity.User;
import com.agrimind.exception.ApiException;
import com.agrimind.repository.CropRepository;
import com.agrimind.repository.FarmRepository;
import com.agrimind.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/farms")
public class FarmController {
    private final CurrentUserService currentUser;
    private final FarmRepository farmRepo;
    private final CropRepository cropRepo;

    public FarmController(CurrentUserService currentUser, FarmRepository farmRepo, CropRepository cropRepo) {
        this.currentUser = currentUser;
        this.farmRepo = farmRepo;
        this.cropRepo = cropRepo;
    }

    @GetMapping
    public List<Map<String, Object>> listFarms() {
        User u = currentUser.getCurrentUser();
        return farmRepo.findByUserIdOrderByCreatedAtDesc(u.getId()).stream().map(this::toFarmMap).toList();
    }

    @PostMapping
    public Map<String, Object> createFarm(@Valid @RequestBody FarmRequest req) {
        User u = currentUser.getCurrentUser();
        Farm f = new Farm();
        f.setUser(u);
        f.setName(req.name().trim());
        f.setLocation(req.location().trim());
        f.setState(req.state());
        f.setDistrict(req.district());
        f.setAreaAcres(req.areaAcres());
        f.setSoilType(req.soilType());
        f.setIrrigationMethod(req.irrigationMethod());
        f.setLatitude(req.latitude());
        f.setLongitude(req.longitude());
        return toFarmMap(farmRepo.save(f));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> deleteFarm(@PathVariable Long id) {
        User u = currentUser.getCurrentUser();
        Farm f = farmRepo.findByIdAndUserId(id, u.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Farm not found."));
        farmRepo.delete(f);
        return Map.of("deleted", true);
    }

    @GetMapping("/crops")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listCrops() {
        User u = currentUser.getCurrentUser();
        return cropRepo.findByFarmUserIdOrderByCreatedAtDesc(u.getId()).stream().map(this::toCropMap).toList();
    }

    @PostMapping("/crops")
    public Map<String, Object> addCrop(@Valid @RequestBody CropRequest req) {
        User u = currentUser.getCurrentUser();
        Farm f = farmRepo.findByIdAndUserId(req.farmId(), u.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Farm not found."));
        Crop c = new Crop();
        c.setFarm(f);
        c.setCropName(req.cropName().trim());
        c.setVariety(req.variety());
        c.setSowingDate(req.sowingDate());
        c.setExpectedHarvestDate(req.expectedHarvestDate());
        c.setStatus(req.status() != null && !req.status().isBlank() ? req.status() : "GROWING");
        c.setAreaAcres(req.areaAcres() != null ? req.areaAcres() : f.getAreaAcres());
        c.setHealthScore(req.healthScore() != null ? req.healthScore() : 86.0);
        c.setNotes(req.notes());
        return toCropMap(cropRepo.save(c));
    }

    @DeleteMapping("/crops/{cropId}")
    public Map<String, Object> deleteCrop(@PathVariable Long cropId) {
        User u = currentUser.getCurrentUser();
        Crop c = cropRepo.findById(cropId)
                .filter(item -> item.getFarm().getUser().getId().equals(u.getId()))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Crop not found."));
        cropRepo.delete(c);
        return Map.of("deleted", true);
    }

    private Map<String, Object> toFarmMap(Farm f) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", f.getId());
        m.put("name", f.getName());
        m.put("location", f.getLocation());
        m.put("state", f.getState());
        m.put("district", f.getDistrict());
        m.put("areaAcres", f.getAreaAcres());
        m.put("soilType", f.getSoilType());
        m.put("irrigationMethod", f.getIrrigationMethod());
        m.put("cropCount", cropRepo.findByFarmId(f.getId()).size());
        m.put("createdAt", f.getCreatedAt().toString());
        return m;
    }

    private Map<String, Object> toCropMap(Crop c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("farmId", c.getFarm().getId());
        m.put("farmName", c.getFarm().getName());
        m.put("cropName", c.getCropName());
        m.put("variety", c.getVariety());
        m.put("sowingDate", c.getSowingDate() != null ? c.getSowingDate().toString() : null);
        m.put("expectedHarvestDate", c.getExpectedHarvestDate() != null ? c.getExpectedHarvestDate().toString() : null);
        m.put("status", c.getStatus());
        m.put("areaAcres", c.getAreaAcres());
        m.put("healthScore", c.getHealthScore());
        m.put("notes", c.getNotes());
        return m;
    }
}
