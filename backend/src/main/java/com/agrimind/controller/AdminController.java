package com.agrimind.controller;

import com.agrimind.dto.ApiDtos.AdminRoleUpdateRequest;
import com.agrimind.dto.ApiDtos.AdminUserStatusRequest;
import com.agrimind.entity.DiseasePrediction;
import com.agrimind.entity.Role;
import com.agrimind.entity.User;
import com.agrimind.exception.ApiException;
import com.agrimind.repository.*;
import com.agrimind.service.AiClientService;
import com.agrimind.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final FarmRepository farmRepo;
    private final DiseasePredictionRepository predRepo;
    private final SoilAnalysisRepository soilRepo;
    private final CropRecommendationRepository cropRecRepo;
    private final AiClientService aiClient;

    public AdminController(UserRepository userRepo, RoleRepository roleRepo, FarmRepository farmRepo,
                           DiseasePredictionRepository predRepo, SoilAnalysisRepository soilRepo,
                           CropRecommendationRepository cropRecRepo, AiClientService aiClient) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.farmRepo = farmRepo;
        this.predRepo = predRepo;
        this.soilRepo = soilRepo;
        this.cropRecRepo = cropRecRepo;
        this.aiClient = aiClient;
    }

    @GetMapping("/overview")
    public Map<String, Object> overview() {
        List<DiseasePrediction> preds = predRepo.findAllByOrderByCreatedAtDesc();
        Map<String, Long> diseaseDist = preds.stream()
                .collect(Collectors.groupingBy(DiseasePrediction::getPredictedDisease, Collectors.counting()));

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("totalUsers", userRepo.count());
        out.put("totalFarmers", userRepo.countByRoleName("FARMER"));
        out.put("totalExperts", userRepo.countByRoleName("EXPERT"));
        out.put("activeUsers", userRepo.countByIsActiveTrue());
        out.put("totalFarms", farmRepo.count());
        out.put("totalPredictions", preds.size());
        out.put("totalSoilTests", soilRepo.count());
        out.put("totalCropRecs", cropRecRepo.count());
        out.put("diseaseAlerts", predRepo.countBySeverityIn(List.of("MEDIUM", "HIGH")));
        out.put("diseaseDistribution", diseaseDist.entrySet().stream()
                .map(e -> Map.of("name", e.getKey(), "count", e.getValue())).toList());
        out.put("aiServiceStatus", aiClient.checkHealth());
        return out;
    }

    @GetMapping("/users")
    public List<Object> users() {
        return userRepo.findAll().stream().map(u -> (Object) CurrentUserService.toDto(u)).toList();
    }

    @PatchMapping("/users/{id}/status")
    public Object updateStatus(@PathVariable Long id, @Valid @RequestBody AdminUserStatusRequest req) {
        User u = userRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        u.setIsActive(req.isActive());
        return CurrentUserService.toDto(userRepo.save(u));
    }

    @PatchMapping("/users/{id}/role")
    public Object updateRole(@PathVariable Long id, @Valid @RequestBody AdminRoleUpdateRequest req) {
        User u = userRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        Role r = roleRepo.findByName(req.role().trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid role: " + req.role()));
        u.setRole(r);
        return CurrentUserService.toDto(userRepo.save(u));
    }
}
