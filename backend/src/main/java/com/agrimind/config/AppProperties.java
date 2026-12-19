package com.agrimind.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "agrimind")
public class AppProperties {
    private Jwt jwt = new Jwt();
    private Ai ai = new Ai();
    private Cors cors = new Cors();
    private Weather weather = new Weather();
    private Uploads uploads = new Uploads();
    private Seed seed = new Seed();

    public static class Jwt {
        private String secret;
        private long expirationMs = 86400000L;
        public String getSecret() { return secret; }
        public void setSecret(String secret) { this.secret = secret; }
        public long getExpirationMs() { return expirationMs; }
        public void setExpirationMs(long expirationMs) { this.expirationMs = expirationMs; }
    }
    public static class Ai {
        private String serviceUrl = "http://localhost:8000";
        public String getServiceUrl() { return serviceUrl; }
        public void setServiceUrl(String serviceUrl) { this.serviceUrl = serviceUrl; }
    }
    public static class Cors {
        private String allowedOrigins = "http://localhost:5173";
        public String getAllowedOrigins() { return allowedOrigins; }
        public void setAllowedOrigins(String allowedOrigins) { this.allowedOrigins = allowedOrigins; }
    }
    public static class Weather {
        private String apiKey = "";
        public String getApiKey() { return apiKey; }
        public void setApiKey(String apiKey) { this.apiKey = apiKey; }
    }
    public static class Uploads {
        private String dir = "./data/uploads";
        public String getDir() { return dir; }
        public void setDir(String dir) { this.dir = dir; }
    }
    public static class Seed {
        private boolean enabled = true;
        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
    }

    public Jwt getJwt() { return jwt; }
    public Ai getAi() { return ai; }
    public Cors getCors() { return cors; }
    public Weather getWeather() { return weather; }
    public Uploads getUploads() { return uploads; }
    public Seed getSeed() { return seed; }
}
