package com.agrimind.service;

import com.agrimind.entity.User;
import com.agrimind.entity.WeatherRecord;
import com.agrimind.repository.WeatherRecordRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class WeatherService {
    private static final Logger log = LoggerFactory.getLogger(WeatherService.class);
    private final RestTemplate restTemplate;
    private final WeatherRecordRepository weatherRepo;

    public WeatherService(WeatherRecordRepository weatherRepo) {
        this.weatherRepo = weatherRepo;
        SimpleClientHttpRequestFactory rf = new SimpleClientHttpRequestFactory();
        rf.setConnectTimeout(4500);
        rf.setReadTimeout(7000);
        this.restTemplate = new RestTemplate(rf);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> getWeatherForLocation(String locationQuery, User user) {
        String loc = (locationQuery == null || locationQuery.isBlank()) ? "Thanjavur, India" : locationQuery.trim();
        try {
            String encoded = URLEncoder.encode(loc, StandardCharsets.UTF_8);
            String geoUrl = "https://geocoding-api.open-meteo.com/v1/search?name=" + encoded + "&count=1&language=en&format=json";
            Map<String, Object> geo = restTemplate.getForObject(geoUrl, Map.class);
            if (geo != null && geo.get("results") instanceof List<?> results && !results.isEmpty()) {
                Map<String, Object> first = (Map<String, Object>) results.get(0);
                double lat = ((Number) first.get("latitude")).doubleValue();
                double lon = ((Number) first.get("longitude")).doubleValue();
                String resolvedName = first.get("name") + (first.get("admin1") != null ? ", " + first.get("admin1") : "") +
                        (first.get("country") != null ? ", " + first.get("country") : "");

                String wxUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
                        "&current=temperature_2m,relative_humidity_2m,precipitation,rain,wind_speed_10m,weather_code" +
                        "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max" +
                        "&timezone=auto&forecast_days=7";
                Map<String, Object> wx = restTemplate.getForObject(wxUrl, Map.class);
                if (wx != null && wx.get("current") instanceof Map<?, ?> cur) {
                    Map<String, Object> daily = (Map<String, Object>) wx.get("daily");
                    double temp = num(cur.get("temperature_2m"));
                    double humidity = num(cur.get("relative_humidity_2m"));
                    double rain = num(cur.get("precipitation"));
                    double wind = num(cur.get("wind_speed_10m"));
                    int code = (int) num(cur.get("weather_code"));
                    String condition = mapWmoCode(code);

                    // Save record
                    WeatherRecord rec = new WeatherRecord();
                    rec.setUser(user);
                    rec.setLocationName(resolvedName);
                    rec.setTemperatureC(temp);
                    rec.setHumidityPercent(humidity);
                    rec.setRainfallMm(rain);
                    rec.setWindSpeedKmh(wind);
                    rec.setWeatherCondition(condition);
                    rec.setDataSource("OPEN_METEO_LIVE");
                    rec.setRecordedAt(LocalDateTime.now());
                    weatherRepo.save(rec);

                    List<Map<String, Object>> forecast = new ArrayList<>();
                    if (daily != null) {
                        List<String> dates = (List<String>) daily.get("time");
                        List<?> tmax = (List<?>) daily.get("temperature_2m_max");
                        List<?> tmin = (List<?>) daily.get("temperature_2m_min");
                        List<?> psum = (List<?>) daily.get("precipitation_sum");
                        List<?> pprob = (List<?>) daily.get("precipitation_probability_max");
                        List<?> wcodes = (List<?>) daily.get("weather_code");
                        List<?> wmax = (List<?>) daily.get("wind_speed_10m_max");
                        for (int i = 0; i < dates.size(); i++) {
                            int wc = (int) num(wcodes.get(i));
                            forecast.add(Map.of(
                                    "date", dates.get(i),
                                    "maxTemp", num(tmax.get(i)),
                                    "minTemp", num(tmin.get(i)),
                                    "rainfallMm", num(psum.get(i)),
                                    "rainProbability", num(pprob.get(i)),
                                    "windSpeedKmh", num(wmax.get(i)),
                                    "condition", mapWmoCode(wc),
                                    "weatherCode", wc
                            ));
                        }
                    }

                    List<String> alerts = buildAlerts(temp, humidity, rain, wind, forecast);
                    List<String> advisories = buildAdvisories(temp, humidity, rain, wind);

                    Map<String, Object> result = new LinkedHashMap<>();
                    result.put("location", resolvedName);
                    result.put("latitude", lat);
                    result.put("longitude", lon);
                    result.put("dataSource", "OPEN_METEO_LIVE");
                    result.put("isLiveData", true);
                    result.put("observedAt", LocalDateTime.now().toString());
                    result.put("current", Map.of(
                            "temperature", temp,
                            "humidity", humidity,
                            "rainfallMm", rain,
                            "windSpeedKmh", wind,
                            "condition", condition,
                            "weatherCode", code
                    ));
                    result.put("forecast", forecast);
                    result.put("alerts", alerts);
                    result.put("recommendations", advisories);
                    return result;
                }
            }
        } catch (Exception e) {
            log.warn("Open-Meteo live weather unavailable for {}: {}", loc, e.getMessage());
        }

        // Honest offline fallback — never pretend it is live!
        Map<String, Object> offline = new LinkedHashMap<>();
        offline.put("location", loc);
        offline.put("dataSource", "OFFLINE_UNAVAILABLE");
        offline.put("isLiveData", false);
        offline.put("notice", "Live weather API (Open-Meteo) is currently unreachable from this network. No fabricated live readings are displayed. Check internet connectivity and retry.");
        offline.put("current", null);
        offline.put("forecast", List.of());
        offline.put("alerts", List.of("Live weather feed offline — rely on local meteorological bulletins before spraying or irrigating."));
        offline.put("recommendations", List.of("Reconnect to fetch real-time Open-Meteo 7-day agricultural forecasts."));
        return offline;
    }

    private List<String> buildAlerts(double temp, double hum, double rain, double wind, List<Map<String, Object>> forecast) {
        List<String> alerts = new ArrayList<>();
        if (temp >= 38) alerts.add("Heat Stress Alert: Temperature ≥ 38°C. Schedule irrigation early morning or late evening.");
        if (rain >= 15) alerts.add("Heavy Rain Alert: High precipitation detected. Pause fertilizer broadcasting and inspect field drainage.");
        if (wind >= 35) alerts.add("Strong Wind Alert: Avoid foliar spraying to prevent chemical drift and check tall crops for lodging.");
        if (hum >= 85 && temp >= 18 && temp <= 30) alerts.add("Fungal Disease Watch: Prolonged warm high humidity favors blight and leaf blast scouting.");
        boolean upcomingRain = forecast.stream().limit(3).anyMatch(d -> num(d.get("rainfallMm")) >= 10);
        if (upcomingRain && alerts.isEmpty()) alerts.add("Upcoming Rain Notice: Significant rainfall expected within 72 hours — consider delaying irrigation.");
        return alerts;
    }

    private List<String> buildAdvisories(double temp, double hum, double rain, double wind) {
        List<String> list = new ArrayList<>();
        if (rain < 1 && wind < 18) list.add("Suitable window for scheduled crop scouting, weeding, or targeted morning spraying.");
        else list.add("Hold foliar spraying until rain stops and wind speed drops below 15 km/h.");
        if (temp >= 32) list.add("Apply organic mulching around shallow-rooted vegetables to conserve soil moisture.");
        if (hum >= 80) list.add("Ensure good canopy spacing and avoid overhead watering late in the day.");
        if (list.size() < 3) list.add("Cross-check upcoming 3-day rainfall probability before running electric irrigation pumps.");
        return list;
    }

    private String mapWmoCode(int code) {
        return switch (code) {
            case 0 -> "Clear Sky";
            case 1, 2 -> "Partly Cloudy";
            case 3 -> "Overcast";
            case 45, 48 -> "Fog / Mist";
            case 51, 53, 55 -> "Light Drizzle";
            case 61, 63, 65 -> "Rain";
            case 80, 81, 82 -> "Rain Showers";
            case 95, 96, 99 -> "Thunderstorm";
            default -> "Cloudy";
        };
    }

    private double num(Object o) {
        return (o instanceof Number n) ? n.doubleValue() : 0.0;
    }
}
