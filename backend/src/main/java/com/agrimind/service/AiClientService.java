package com.agrimind.service;

import com.agrimind.config.AppProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

@Service
public class AiClientService {
    private static final Logger log = LoggerFactory.getLogger(AiClientService.class);
    private final String baseUrl;
    private final RestTemplate restTemplate;

    public AiClientService(AppProperties properties) {
        this.baseUrl = properties.getAi().getServiceUrl().replaceAll("/+$", "");
        SimpleClientHttpRequestFactory rf = new SimpleClientHttpRequestFactory();
        rf.setConnectTimeout(4000);
        rf.setReadTimeout(20000);
        this.restTemplate = new RestTemplate(rf);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> checkHealth() {
        try {
            ResponseEntity<Map> res = restTemplate.getForEntity(baseUrl + "/health", Map.class);
            if (res.getBody() != null) return res.getBody();
        } catch (Exception e) {
            log.debug("AI service health unreachable: {}", e.getMessage());
        }
        return Map.of("status", "DOWN", "service", "AgriMind AI Service", "diseaseModelMode", "offline-demo", "cropModelLoaded", false);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> predictDisease(MultipartFile file, String cropType) {
        try {
            byte[] bytes = file.getBytes();
            String filename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "leaf.jpg";
            ByteArrayResource resource = new ByteArrayResource(bytes) {
                @Override
                public String getFilename() { return filename; }
            };
            HttpHeaders partHeaders = new HttpHeaders();
            MediaType mt = MediaType.IMAGE_JPEG;
            if (file.getContentType() != null) {
                try { mt = MediaType.parseMediaType(file.getContentType()); } catch (Exception ignored) {}
            }
            partHeaders.setContentType(mt);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", new HttpEntity<>(resource, partHeaders));
            body.add("cropType", cropType != null ? cropType : "General Crop");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            ResponseEntity<Map> res = restTemplate.postForEntity(
                    baseUrl + "/predict/disease",
                    new HttpEntity<>(body, headers),
                    Map.class
            );
            if (res.getBody() != null) return res.getBody();
        } catch (Exception e) {
            log.warn("FastAPI disease service unavailable ({}); returning clearly marked offline demo result.", e.getMessage());
        }
        return buildOfflineDiseaseFallback(cropType);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> predictCrop(Map<String, Object> payload) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            ResponseEntity<Map> res = restTemplate.postForEntity(
                    baseUrl + "/predict/crop",
                    new HttpEntity<>(payload, headers),
                    Map.class
            );
            if (res.getBody() != null) return res.getBody();
        } catch (Exception e) {
            log.warn("FastAPI crop service unavailable ({}); returning rule-based demo fallback.", e.getMessage());
        }
        return buildOfflineCropFallback(payload);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> analyzeSoil(Map<String, Object> payload) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            ResponseEntity<Map> res = restTemplate.postForEntity(
                    baseUrl + "/analyze/soil",
                    new HttpEntity<>(payload, headers),
                    Map.class
            );
            if (res.getBody() != null) return res.getBody();
        } catch (Exception e) {
            log.warn("FastAPI soil service unavailable ({}); using local agronomic banding.", e.getMessage());
        }
        return buildOfflineSoilFallback(payload);
    }

    private Map<String, Object> buildOfflineDiseaseFallback(String cropType) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("detectedCrop", cropType != null ? cropType : "General Crop");
        m.put("predictedDisease", "Service Offline – Preliminary Review Required");
        m.put("confidenceScore", 0.0);
        m.put("cropHealthStatus", "Demo Mode (AI Service Offline)");
        m.put("severity", "LOW");
        m.put("leafHealthScore", 0.0);
        m.put("description", "The Python FastAPI AI microservice is currently unreachable. Start the AI service on port 8000 to perform image feature extraction and disease screening.");
        m.put("causes", List.of("AI microservice offline or not started"));
        m.put("symptoms", List.of("Unable to inspect uploaded leaf pixels while AI service is down"));
        m.put("recommendedTreatment", "Start the Python AI service (`uvicorn main:app --port 8000`) and retry your scan.");
        m.put("preventiveMeasures", List.of("Keep plants well-spaced and dry at dusk.", "Inspect undersides of leaves weekly."));
        m.put("organicOptions", List.of("Maintain compost-rich soil and monitor with local KVK advisor."));
        m.put("chemicalInfo", "No chemical input recommended without a verified diagnosis.");
        m.put("safetyPrecautions", List.of("Always follow product labels and wear PPE when applying any input."));
        m.put("modelType", "offline-demo-mode");
        m.put("isDemoModel", true);
        m.put("modelNotice", "DEMO MODE: Python AI microservice is offline. No real AI prediction was produced.");
        return m;
    }

    private Map<String, Object> buildOfflineCropFallback(Map<String, Object> payload) {
        double rainfall = toDouble(payload.get("rainfall"), 100);
        double ph = toDouble(payload.get("ph"), 6.5);
        List<Map<String, Object>> recs = new ArrayList<>();
        if (rainfall > 150) {
            recs.add(recItem(1, "Rice", 82.0, "Good", "Clayey / Loamy", "110–150 days", "High (1,200–1,800 mm)", "Kharif", "High rainfall favors paddy; use alternate wetting and drying."));
            recs.add(recItem(2, "Jute", 68.0, "Good", "Alluvial", "120–140 days", "High (1,200–1,800 mm)", "Kharif", "Ensure proper drainage at early seedling stage."));
            recs.add(recItem(3, "Coconut", 61.0, "Moderate", "Coastal / Red Loam", "Perennial", "High (1,200–2,000 mm)", "All-season", "Basin mulching retains moisture."));
            recs.add(recItem(4, "Banana", 54.0, "Moderate", "Rich Loamy", "300–365 days", "High (1,500–2,200 mm)", "All-season", "Add organic compost and wind protection."));
            recs.add(recItem(5, "Maize", 46.0, "Moderate", "Well-drained Loamy", "90–120 days", "Moderate (500–800 mm)", "Kharif / Rabi", "Avoid prolonged standing water."));
        } else {
            recs.add(recItem(1, "Maize", 78.0, "Good", "Well-drained Loamy", "90–120 days", "Moderate (500–800 mm)", "Kharif / Rabi", "Critical watering at tasseling and grain fill."));
            recs.add(recItem(2, "Chickpea", 71.0, ph >= 6.2 ? "Excellent" : "Moderate", "Sandy Loam / Black", "95–120 days", "Low (300–450 mm)", "Rabi", "Nitrogen-fixing legume suited to moderate rainfall."));
            recs.add(recItem(3, "Cotton", 64.0, "Good", "Black Cotton", "150–180 days", "Moderate (600–900 mm)", "Kharif", "Scout weekly with pheromone traps."));
            recs.add(recItem(4, "Mungbean", 57.0, "Good", "Loamy / Sandy Loam", "60–75 days", "Low (300–450 mm)", "Zaid / Kharif", "Great short-duration rotation crop."));
            recs.add(recItem(5, "Blackgram", 49.0, "Moderate", "Black / Loamy", "70–90 days", "Low–Moderate (350–500 mm)", "Kharif / Rabi", "Rhizobium seed inoculation boosts yield potential."));
        }
        return Map.of(
                "modelType", "offline-rule-demo",
                "isDemoMode", true,
                "recommendations", recs,
                "disclaimer", "DEMO MODE (Python AI service offline): heuristic suitability estimates only — not guaranteed yield."
        );
    }

    private Map<String, Object> recItem(int rank, String crop, double pct, String compat, String soil, String days, String water, String season, String tip) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("rank", rank); m.put("crop", crop); m.put("suitabilityPercent", pct);
        m.put("soilCompatibility", compat); m.put("optimalSoilType", soil);
        m.put("growingPeriod", days); m.put("waterRequirement", water);
        m.put("idealSeason", season); m.put("farmingRecommendation", tip);
        return m;
    }

    private Map<String, Object> buildOfflineSoilFallback(Map<String, Object> p) {
        double n = toDouble(p.get("nitrogen"), 60);
        double phos = toDouble(p.get("phosphorus"), 40);
        double k = toDouble(p.get("potassium"), 40);
        double ph = toDouble(p.get("ph"), 6.5);
        double oc = toDouble(p.get("organicCarbon"), 0.65);

        String nSt = n < 50 ? "DEFICIENT" : (n < 70 ? "LOW" : (n > 130 ? "EXCESS" : "OPTIMAL"));
        String pSt = phos < 25 ? "DEFICIENT" : (phos < 38 ? "LOW" : (phos > 80 ? "EXCESS" : "OPTIMAL"));
        String kSt = k < 25 ? "DEFICIENT" : (k < 38 ? "LOW" : (k > 90 ? "EXCESS" : "OPTIMAL"));
        String phSt = ph < 5.8 ? "ACIDIC" : (ph > 7.5 ? "ALKALINE" : "OPTIMAL");
        String ocSt = oc < 0.5 ? "LOW" : (oc > 1.2 ? "HIGH" : "OPTIMAL");

        double score = 100;
        for (String st : List.of(nSt, pSt, kSt)) {
            if ("DEFICIENT".equals(st)) score -= 18;
            else if ("LOW".equals(st)) score -= 10;
            else if ("EXCESS".equals(st)) score -= 6;
        }
        if (!"OPTIMAL".equals(phSt)) score -= 12;
        if ("LOW".equals(ocSt)) score -= 10;
        score = Math.max(20, Math.min(100, score));

        List<String> defs = new ArrayList<>();
        List<String> cats = new ArrayList<>();
        List<String> orgs = new ArrayList<>();
        List<String> times = new ArrayList<>();
        if (!"OPTIMAL".equals(nSt) && !"EXCESS".equals(nSt)) {
            defs.add("Nitrogen (N)");
            cats.add("Nitrogenous Fertilizer Category (e.g., Neem-Coated Urea / Ammonium Sulphate class)");
            orgs.add("Vermicompost, FYM, neem cake, or green leaf manure.");
            times.add("Split into basal and vegetative/tillering applications.");
        }
        if (!"OPTIMAL".equals(pSt) && !"EXCESS".equals(pSt)) {
            defs.add("Phosphorus (P)");
            cats.add("Phosphatic Fertilizer Category (e.g., SSP / DAP class)");
            orgs.add("Compost-enriched rock phosphate or Phosphate Solubilizing Bacteria (PSB).");
            times.add("Apply basally near the root zone prior to sowing.");
        }
        if (!"OPTIMAL".equals(kSt) && !"EXCESS".equals(kSt)) {
            defs.add("Potassium (K)");
            cats.add("Potassic Fertilizer Category (e.g., MOP / SOP class)");
            orgs.add("Wood ash (sparingly) or potassium-mobilizing biofertilizers.");
            times.add("Basal application with a split during flowering/fruiting if needed.");
        }
        if ("ACIDIC".equals(phSt)) {
            defs.add("Low Soil pH (Acidic)");
            cats.add("Soil Amendment: Agricultural Lime / Dolomite");
            orgs.add("Well-rotted compost buffers pH gradually.");
            times.add("Apply 2–3 weeks before sowing.");
        } else if ("ALKALINE".equals(phSt)) {
            defs.add("High Soil pH (Alkaline)");
            cats.add("Soil Amendment: Agricultural Gypsum");
            orgs.add("Green manuring and compost improve alkaline soil buffering.");
            times.add("Incorporate prior to planting after lab confirmation.");
        }
        if (cats.isEmpty()) {
            cats.add("Balanced Maintenance — Nutrients within general reference bands.");
            orgs.add("Continue organic compost additions between crop cycles.");
            times.add("Standard stage-wise crop maintenance.");
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("crop", p.getOrDefault("crop", "General"));
        out.put("soilHealthScore", score);
        out.put("status", Map.of("nitrogen", nSt, "phosphorus", pSt, "potassium", kSt, "ph", phSt, "organicCarbon", ocSt));
        out.put("deficiencies", defs);
        out.put("recommendedCategories", cats);
        out.put("organicAlternatives", orgs);
        out.put("applicationTiming", times);
        out.put("safetyPrecautions", List.of(
                "Verify exact rates against a Soil Health Card or KVK agronomist.",
                "Wear gloves and mask when handling fertilizers.",
                "Store away from children, livestock, and water sources."
        ));
        out.put("disclaimer", "General category and timing guidance only (no unsupported exact chemical dosages).");
        return out;
    }

    private double toDouble(Object o, double def) {
        if (o instanceof Number n) return n.doubleValue();
        try { return Double.parseDouble(String.valueOf(o)); } catch (Exception e) { return def; }
    }
}
