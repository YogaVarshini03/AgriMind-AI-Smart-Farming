package com.agrimind.controller;

import com.agrimind.dto.ApiDtos.FertilizerRequest;
import com.agrimind.entity.Farm;
import com.agrimind.entity.FertilizerRecord;
import com.agrimind.entity.User;
import com.agrimind.repository.FarmRepository;
import com.agrimind.repository.FertilizerRecordRepository;
import com.agrimind.service.AiClientService;
import com.agrimind.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/fertilizer")
public class FertilizerController {
    private final CurrentUserService currentUser;
    private final AiClientService aiClient;
    private final FertilizerRecordRepository repo;
    private final FarmRepository farmRepo;

    public FertilizerController(CurrentUserService currentUser, AiClientService aiClient,
                                FertilizerRecordRepository repo, FarmRepository farmRepo) {
        this.currentUser = currentUser;
        this.aiClient = aiClient;
        this.repo = repo;
        this.farmRepo = farmRepo;
    }

    @PostMapping("/recommend")
    public Map<String, Object> recommend(@Valid @RequestBody FertilizerRequest req) {
        User u = currentUser.getCurrentUser();
        Map<String, Object> ai = aiClient.analyzeSoil(Map.of(
                "crop", req.cropName(),
                "nitrogen", req.nitrogen(),
                "phosphorus", req.phosphorus(),
                "potassium", req.potassium(),
                "ph", req.ph(),
                "moisture", 48.0,
                "organicCarbon", 0.65
        ));
        FertilizerRecord fr = new FertilizerRecord();
        fr.setUser(u);
        if (req.farmId() != null) {
            Farm f = farmRepo.findByIdAndUserId(req.farmId(), u.getId()).orElse(null);
            fr.setFarm(f);
        }
        fr.setCropName(req.cropName());
        fr.setNitrogen(req.nitrogen());
        fr.setPhosphorus(req.phosphorus());
        fr.setPotassium(req.potassium());
        fr.setPh(req.ph());
        fr.setDeficiencies(join(ai.get("deficiencies")));
        fr.setRecommendedCategories(join(ai.get("recommendedCategories")));
        fr.setOrganicAlternatives(join(ai.get("organicAlternatives")));
        fr.setApplicationTiming(join(ai.get("applicationTiming")));
        repo.save(fr);

        Map<String, Object> out = new LinkedHashMap<>(ai);
        out.put("id", fr.getId());
        out.put("createdAt", fr.getCreatedAt().toString());
        return out;
    }

    @GetMapping("/history")
    public List<Map<String, Object>> history() {
        User u = currentUser.getCurrentUser();
        return repo.findByUserIdOrderByCreatedAtDesc(u.getId()).stream().map(f -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", f.getId());
            m.put("cropName", f.getCropName());
            m.put("nitrogen", f.getNitrogen());
            m.put("phosphorus", f.getPhosphorus());
            m.put("potassium", f.getPotassium());
            m.put("ph", f.getPh());
            m.put("deficiencies", f.getDeficiencies());
            m.put("recommendedCategories", f.getRecommendedCategories());
            m.put("organicAlternatives", f.getOrganicAlternatives());
            m.put("applicationTiming", f.getApplicationTiming());
            m.put("createdAt", f.getCreatedAt().toString());
            return m;
        }).toList();
    }

    private String join(Object o) {
        if (o instanceof List<?> l) return String.join(" | ", l.stream().map(String::valueOf).toList());
        return o != null ? String.valueOf(o) : "";
    }
}
