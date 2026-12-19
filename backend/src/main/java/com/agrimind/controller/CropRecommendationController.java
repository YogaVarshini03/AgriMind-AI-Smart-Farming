package com.agrimind.controller;

import com.agrimind.dto.ApiDtos.CropRecommendationRequest;
import com.agrimind.entity.CropRecommendation;
import com.agrimind.entity.User;
import com.agrimind.repository.CropRecommendationRepository;
import com.agrimind.service.AiClientService;
import com.agrimind.service.CurrentUserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/crop-recommendation")
public class CropRecommendationController {
    private final CurrentUserService currentUser;
    private final AiClientService aiClient;
    private final CropRecommendationRepository repo;
    private final ObjectMapper mapper = new ObjectMapper();

    public CropRecommendationController(CurrentUserService currentUser, AiClientService aiClient,
                                        CropRecommendationRepository repo) {
        this.currentUser = currentUser;
        this.aiClient = aiClient;
        this.repo = repo;
    }

    @PostMapping
    @SuppressWarnings("unchecked")
    public Map<String, Object> recommend(@Valid @RequestBody CropRecommendationRequest req) {
        User u = currentUser.getCurrentUser();
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("nitrogen", req.nitrogen());
        payload.put("phosphorus", req.phosphorus());
        payload.put("potassium", req.potassium());
        payload.put("temperature", req.temperature());
        payload.put("humidity", req.humidity());
        payload.put("ph", req.ph());
        payload.put("rainfall", req.rainfall());
        payload.put("soilType", req.soilType() != null ? req.soilType() : "");
        payload.put("season", req.season() != null ? req.season() : "");
        payload.put("location", req.location() != null ? req.location() : "");

        Map<String, Object> ai = aiClient.predictCrop(payload);
        List<Map<String, Object>> recs = (List<Map<String, Object>>) ai.getOrDefault("recommendations", List.of());
        String topCrop = recs.isEmpty() ? "Maize" : String.valueOf(recs.get(0).get("crop"));
        double topSuit = recs.isEmpty() ? 0.0 : ((Number) recs.get(0).get("suitabilityPercent")).doubleValue();

        CropRecommendation entity = new CropRecommendation();
        entity.setUser(u);
        entity.setSoilType(req.soilType());
        entity.setSeason(req.season());
        entity.setLocation(req.location());
        entity.setPh(req.ph());
        entity.setNitrogen(req.nitrogen());
        entity.setPhosphorus(req.phosphorus());
        entity.setPotassium(req.potassium());
        entity.setTemperature(req.temperature());
        entity.setHumidity(req.humidity());
        entity.setRainfall(req.rainfall());
        entity.setTopCrop(topCrop);
        entity.setTopSuitability(topSuit);
        entity.setModelType(String.valueOf(ai.getOrDefault("modelType", "unknown")));
        try {
            entity.setResultsJson(mapper.writeValueAsString(recs));
        } catch (Exception e) {
            entity.setResultsJson("[]");
        }
        repo.save(entity);

        Map<String, Object> res = new LinkedHashMap<>(ai);
        res.put("id", entity.getId());
        res.put("createdAt", entity.getCreatedAt().toString());
        return res;
    }

    @GetMapping("/history")
    public List<Map<String, Object>> history() {
        User u = currentUser.getCurrentUser();
        return repo.findByUserIdOrderByCreatedAtDesc(u.getId()).stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", r.getId());
            m.put("soilType", r.getSoilType());
            m.put("season", r.getSeason());
            m.put("location", r.getLocation());
            m.put("topCrop", r.getTopCrop());
            m.put("topSuitability", r.getTopSuitability());
            m.put("modelType", r.getModelType());
            m.put("ph", r.getPh());
            m.put("nitrogen", r.getNitrogen());
            m.put("phosphorus", r.getPhosphorus());
            m.put("potassium", r.getPotassium());
            m.put("createdAt", r.getCreatedAt().toString());
            return m;
        }).toList();
    }
}
