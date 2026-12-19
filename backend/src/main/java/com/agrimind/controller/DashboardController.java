package com.agrimind.controller;

import com.agrimind.entity.*;
import com.agrimind.repository.*;
import com.agrimind.service.CurrentUserService;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final CurrentUserService currentUser;
    private final FarmRepository farmRepo;
    private final CropRepository cropRepo;
    private final DiseasePredictionRepository predRepo;
    private final SoilAnalysisRepository soilRepo;
    private final IrrigationRecordRepository irrRepo;
    private final FarmingTaskRepository taskRepo;
    private final NotificationRepository notifRepo;

    public DashboardController(CurrentUserService currentUser, FarmRepository farmRepo,
                               CropRepository cropRepo, DiseasePredictionRepository predRepo,
                               SoilAnalysisRepository soilRepo, IrrigationRecordRepository irrRepo,
                               FarmingTaskRepository taskRepo, NotificationRepository notifRepo) {
        this.currentUser = currentUser;
        this.farmRepo = farmRepo;
        this.cropRepo = cropRepo;
        this.predRepo = predRepo;
        this.soilRepo = soilRepo;
        this.irrRepo = irrRepo;
        this.taskRepo = taskRepo;
        this.notifRepo = notifRepo;
    }

    @GetMapping("/summary")
    @Transactional(readOnly = true)
    public Map<String, Object> summary() {
        User u = currentUser.getCurrentUser();
        List<Farm> farms = farmRepo.findByUserIdOrderByCreatedAtDesc(u.getId());
        List<Crop> crops = cropRepo.findByFarmUserIdOrderByCreatedAtDesc(u.getId());
        List<DiseasePrediction> preds = predRepo.findByUserIdOrderByCreatedAtDesc(u.getId());
        List<SoilAnalysis> soils = soilRepo.findByUserIdOrderByCreatedAtDesc(u.getId());
        List<IrrigationRecord> irrs = irrRepo.findByUserIdOrderByScheduledDateDesc(u.getId());
        List<FarmingTask> tasks = taskRepo.findByUserIdOrderByDueDateAsc(u.getId());
        long unread = notifRepo.countByUserIdAndIsReadFalse(u.getId());

        double totalArea = farms.stream().mapToDouble(f -> f.getAreaAcres() != null ? f.getAreaAcres() : 0.0).sum();
        if (totalArea == 0.0 && u.getLandSizeAcres() != null) totalArea = u.getLandSizeAcres();

        double avgHealth = crops.isEmpty() ? 86.0 :
                crops.stream().mapToDouble(c -> c.getHealthScore() != null ? c.getHealthScore() : 85.0).average().orElse(86.0);

        long alertsCount = preds.stream().filter(p -> !"NONE".equalsIgnoreCase(p.getSeverity())).count();
        double latestMoisture = soils.isEmpty() ? 46.0 : soils.get(0).getMoisturePercent();
        String irrigationStatus = irrs.isEmpty() ? "Standby" : irrs.get(0).getStatus();

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("totalFarmAreaAcres", Math.round(totalArea * 10.0) / 10.0);
        out.put("farmCount", farms.size());
        out.put("activeCropsCount", crops.size());
        out.put("cropHealthScore", Math.round(avgHealth * 10.0) / 10.0);
        out.put("diseaseAlertsCount", alertsCount);
        out.put("soilMoisturePercent", latestMoisture);
        out.put("irrigationStatus", irrigationStatus);
        out.put("unreadNotifications", unread);
        out.put("recentPredictions", preds.stream().limit(5).map(p -> Map.of(
                "id", p.getId(),
                "cropType", p.getCropType(),
                "predictedDisease", p.getPredictedDisease(),
                "confidenceScore", p.getConfidenceScore(),
                "severity", p.getSeverity(),
                "healthStatus", p.getHealthStatus(),
                "isDemoModel", p.getIsDemoModel(),
                "createdAt", p.getCreatedAt().toString()
        )).toList());
        out.put("upcomingTasks", tasks.stream().limit(5).map(t -> Map.of(
                "id", t.getId(),
                "title", t.getTitle(),
                "category", t.getCategory(),
                "dueDate", t.getDueDate().toString(),
                "priority", t.getPriority(),
                "status", t.getStatus()
        )).toList());
        out.put("crops", crops.stream().limit(6).map(c -> Map.of(
                "id", c.getId(),
                "cropName", c.getCropName(),
                "variety", c.getVariety() != null ? c.getVariety() : "",
                "status", c.getStatus(),
                "healthScore", c.getHealthScore() != null ? c.getHealthScore() : 85.0,
                "farmName", c.getFarm().getName()
        )).toList());
        out.put("isSampleDataIncluded", true);
        return out;
    }
}
