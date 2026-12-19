package com.agrimind.controller;

import com.agrimind.service.AiClientService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {
    private final AiClientService aiClient;

    public HealthController(AiClientService aiClient) {
        this.aiClient = aiClient;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "AgriMind Backend API",
                "timestamp", LocalDateTime.now().toString(),
                "aiService", aiClient.checkHealth()
        );
    }
}
