package com.agrimind.controller;

import com.agrimind.dto.ApiDtos.SoilRequest;
import com.agrimind.entity.Farm;
import com.agrimind.entity.SoilAnalysis;
import com.agrimind.entity.User;
import com.agrimind.repository.FarmRepository;
import com.agrimind.repository.SoilAnalysisRepository;
import com.agrimind.service.AiClientService;
import com.agrimind.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/soil")
public class SoilController {
    private final CurrentUserService currentUser;
    private final AiClientService aiClient;
    private final SoilAnalysisRepository repo;
    private final FarmRepository farmRepo;

    public SoilController(CurrentUserService currentUser, AiClientService aiClient,
                          SoilAnalysisRepository repo, FarmRepository farmRepo) {
        this.currentUser = currentUser;
        this.aiClient = aiClient;
        this.repo = repo;
        this.farmRepo = farmRepo;
    }

    @PostMapping("/analyze")
    public Map<String, Object> analyze(@Valid @RequestBody SoilRequest req) {
        User u = currentUser.getCurrentUser();
        Map<String, Object> payload = Map.of(
                "crop", req.cropTarget(),
                "nitrogen", req.nitrogen(),
                "phosphorus", req.phosphorus(),
                "potassium", req.potassium(),
                "ph", req.ph(),
                "moisture", req.moisturePercent(),
                "organicCarbon", req.organicCarbon()
        );
        Map<String, Object> ai = aiClient.analyzeSoil(payload);
        double score = ai.get("soilHealthScore") instanceof Number n ? n.doubleValue() : 75.0;
        String defs = join(ai.get("deficiencies"));
        String recs = join(ai.get("recommendedCategories"));

        SoilAnalysis entity = new SoilAnalysis();
        entity.setUser(u);
        if (req.farmId() != null) {
            Farm f = farmRepo.findByIdAndUserId(req.farmId(), u.getId()).orElse(null);
            entity.setFarm(f);
        }
        entity.setCropTarget(req.cropTarget());
        entity.setSoilType(req.soilType());
        entity.setPh(req.ph());
        entity.setNitrogen(req.nitrogen());
        entity.setPhosphorus(req.phosphorus());
        entity.setPotassium(req.potassium());
        entity.setMoisturePercent(req.moisturePercent());
        entity.setOrganicCarbon(req.organicCarbon());
        entity.setHealthScore(score);
        entity.setDeficiencies(defs.isBlank() ? "None" : defs);
        entity.setRecommendations(recs);
        repo.save(entity);

        Map<String, Object> out = new LinkedHashMap<>(ai);
        out.put("id", entity.getId());
        out.put("soilType", entity.getSoilType());
        out.put("moisturePercent", entity.getMoisturePercent());
        out.put("organicCarbon", entity.getOrganicCarbon());
        out.put("createdAt", entity.getCreatedAt().toString());
        return out;
    }

    @GetMapping("/history")
    public List<Map<String, Object>> history() {
        User u = currentUser.getCurrentUser();
        return repo.findByUserIdOrderByCreatedAtDesc(u.getId()).stream().map(s -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("cropTarget", s.getCropTarget());
            m.put("soilType", s.getSoilType());
            m.put("ph", s.getPh());
            m.put("nitrogen", s.getNitrogen());
            m.put("phosphorus", s.getPhosphorus());
            m.put("potassium", s.getPotassium());
            m.put("moisturePercent", s.getMoisturePercent());
            m.put("organicCarbon", s.getOrganicCarbon());
            m.put("healthScore", s.getHealthScore());
            m.put("deficiencies", s.getDeficiencies());
            m.put("recommendations", s.getRecommendations());
            m.put("createdAt", s.getCreatedAt().toString());
            return m;
        }).toList();
    }

    private String join(Object o) {
        if (o instanceof List<?> l) return String.join(", ", l.stream().map(String::valueOf).toList());
        return o != null ? String.valueOf(o) : "";
    }
}
