package com.agrimind.controller;

import com.agrimind.entity.User;
import com.agrimind.service.CurrentUserService;
import com.agrimind.service.WeatherService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {
    private final WeatherService weatherService;
    private final CurrentUserService currentUser;

    public WeatherController(WeatherService weatherService, CurrentUserService currentUser) {
        this.weatherService = weatherService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public Map<String, Object> getWeather(@RequestParam(value = "location", required = false) String location) {
        User u = currentUser.getCurrentUser();
        String fallback = (u.getDistrict() != null && !u.getDistrict().isBlank())
                ? u.getDistrict() + (u.getState() != null ? ", " + u.getState() : "")
                : "Thanjavur, India";
        return weatherService.getWeatherForLocation((location == null || location.isBlank()) ? fallback : location, u);
    }
}
