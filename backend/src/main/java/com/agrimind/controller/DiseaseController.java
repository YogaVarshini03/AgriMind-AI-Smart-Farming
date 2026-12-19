package com.agrimind.controller;

import com.agrimind.config.AppProperties;
import com.agrimind.entity.DiseasePrediction;
import com.agrimind.entity.Farm;
import com.agrimind.entity.Notification;
import com.agrimind.entity.User;
import com.agrimind.exception.ApiException;
import com.agrimind.repository.CropDiseaseRepository;
import com.agrimind.repository.DiseasePredictionRepository;
import com.agrimind.repository.FarmRepository;
import com.agrimind.repository.NotificationRepository;
import com.agrimind.service.AiClientService;
import com.agrimind.service.CurrentUserService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

@RestController
@RequestMapping("/api/disease")
public class DiseaseController {
    private static final Set<String> ALLOWED_MIME = Set.of("image/jpeg", "image/jpg", "image/png", "image/webp");
    private final CurrentUserService currentUser;
    private final AiClientService aiClient;
    private final DiseasePredictionRepository predRepo;
    private final CropDiseaseRepository catalogRepo;
    private final FarmRepository farmRepo;
    private final NotificationRepository notifRepo;
    private final AppProperties props;

    public DiseaseController(CurrentUserService currentUser, AiClientService aiClient,
                             DiseasePredictionRepository predRepo, CropDiseaseRepository catalogRepo,
                             FarmRepository farmRepo, NotificationRepository notifRepo, AppProperties props) {
        this.currentUser = currentUser;
        this.aiClient = aiClient;
        this.predRepo = predRepo;
        this.catalogRepo = catalogRepo;
        this.farmRepo = farmRepo;
        this.notifRepo = notifRepo;
        this.props = props;
    }

    @PostMapping("/predict")
    public Map<String, Object> predict(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "cropType", defaultValue = "General Crop") String cropType,
            @RequestParam(value = "farmId", required = false) Long farmId
    ) {
        User u = currentUser.getCurrentUser();
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please upload a crop leaf image.");
        }
        if (file.getSize() > 10L * 1024L * 1024L) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Image exceeds the 10 MB upload limit.");
        }
        String ct = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        if (!ALLOWED_MIME.contains(ct)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only JPG, PNG, or WEBP leaf images are allowed.");
        }

        // Save sanitized copy safely inside uploads dir
        String ext = ct.contains("png") ? ".png" : (ct.contains("webp") ? ".webp" : ".jpg");
        String storedName = UUID.randomUUID() + ext;
        try {
            Path dir = Path.of(props.getUploads().getDir()).toAbsolutePath().normalize();
            Files.createDirectories(dir);
            Files.write(dir.resolve(storedName), file.getBytes());
        } catch (Exception ignored) {
            storedName = null;
        }

        Map<String, Object> ai = aiClient.predictDisease(file, cropType);
        DiseasePrediction dp = new DiseasePrediction();
        dp.setUser(u);
        if (farmId != null) {
            Farm f = farmRepo.findByIdAndUserId(farmId, u.getId()).orElse(null);
            dp.setFarm(f);
        }
        dp.setCropType(String.valueOf(ai.getOrDefault("detectedCrop", cropType)));
        dp.setPredictedDisease(String.valueOf(ai.getOrDefault("predictedDisease", "Unknown")));
        dp.setConfidenceScore(toDouble(ai.get("confidenceScore")));
        dp.setHealthStatus(String.valueOf(ai.getOrDefault("cropHealthStatus", "Unknown")));
        dp.setSeverity(String.valueOf(ai.getOrDefault("severity", "LOW")));
        dp.setLeafHealthScore(toDouble(ai.get("leafHealthScore")));
        dp.setModelType(String.valueOf(ai.getOrDefault("modelType", "unknown")));
        dp.setIsDemoModel(Boolean.TRUE.equals(ai.get("isDemoModel")));
        dp.setImageFilename(storedName);
        dp.setDescription(String.valueOf(ai.getOrDefault("description", "")));
        dp.setRecommendedTreatment(String.valueOf(ai.getOrDefault("recommendedTreatment", "")));
        dp.setOrganicOptions(joinList(ai.get("organicOptions")));
        dp.setChemicalInfo(String.valueOf(ai.getOrDefault("chemicalInfo", "")));
        dp.setPreventiveMeasures(joinList(ai.get("preventiveMeasures")));
        predRepo.save(dp);

        if ("HIGH".equalsIgnoreCase(dp.getSeverity()) || "MEDIUM".equalsIgnoreCase(dp.getSeverity())) {
            Notification n = new Notification();
            n.setUser(u);
            n.setTitle("Disease Screening Alert: " + dp.getPredictedDisease());
            n.setMessage(dp.getCropType() + " scan flagged " + dp.getSeverity() + " risk (" + dp.getConfidenceScore() + "% score). Review treatment & verify with KVK.");
            n.setCategory("DISEASE");
            n.setSeverity("HIGH".equalsIgnoreCase(dp.getSeverity()) ? "ALERT" : "WARNING");
            notifRepo.save(n);
        }

        Map<String, Object> response = new LinkedHashMap<>(ai);
        response.put("id", dp.getId());
        response.put("createdAt", dp.getCreatedAt().toString());
        return response;
    }

    @GetMapping("/history")
    public List<Map<String, Object>> history() {
        User u = currentUser.getCurrentUser();
        return predRepo.findByUserIdOrderByCreatedAtDesc(u.getId()).stream().map(this::toMap).toList();
    }

    @GetMapping("/catalog")
    public Object catalog() {
        return catalogRepo.findAll();
    }

    private Map<String, Object> toMap(DiseasePrediction p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("cropType", p.getCropType());
        m.put("predictedDisease", p.getPredictedDisease());
        m.put("confidenceScore", p.getConfidenceScore());
        m.put("healthStatus", p.getHealthStatus());
        m.put("severity", p.getSeverity());
        m.put("leafHealthScore", p.getLeafHealthScore());
        m.put("modelType", p.getModelType());
        m.put("isDemoModel", p.getIsDemoModel());
        m.put("description", p.getDescription());
        m.put("recommendedTreatment", p.getRecommendedTreatment());
        m.put("organicOptions", p.getOrganicOptions());
        m.put("chemicalInfo", p.getChemicalInfo());
        m.put("preventiveMeasures", p.getPreventiveMeasures());
        m.put("createdAt", p.getCreatedAt().toString());
        return m;
    }

    private double toDouble(Object o) {
        return (o instanceof Number n) ? n.doubleValue() : 0.0;
    }

    private String joinList(Object o) {
        if (o instanceof List<?> l) {
            return String.join("\n", l.stream().map(String::valueOf).toList());
        }
        return o != null ? String.valueOf(o) : "";
    }
}
