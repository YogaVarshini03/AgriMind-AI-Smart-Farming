package com.agrimind.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_recommendations", indexes = {
    @Index(name = "idx_croprec_user", columnList = "user_id")
})
public class CropRecommendation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "soil_type", length = 60)
    private String soilType;

    @Column(length = 40)
    private String season;

    @Column(length = 120)
    private String location;

    @Column(nullable = false)
    private Double ph;
    @Column(nullable = false)
    private Double nitrogen;
    @Column(nullable = false)
    private Double phosphorus;
    @Column(nullable = false)
    private Double potassium;
    @Column(nullable = false)
    private Double temperature;
    @Column(nullable = false)
    private Double humidity;
    @Column(nullable = false)
    private Double rainfall;

    @Column(name = "top_crop", nullable = false, length = 80)
    private String topCrop;

    @Column(name = "top_suitability", nullable = false)
    private Double topSuitability;

    @Column(name = "results_json", nullable = false, columnDefinition = "TEXT")
    private String resultsJson;

    @Column(name = "model_type", nullable = false, length = 60)
    private String modelType;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getSoilType() { return soilType; }
    public void setSoilType(String soilType) { this.soilType = soilType; }
    public String getSeason() { return season; }
    public void setSeason(String season) { this.season = season; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public Double getPh() { return ph; }
    public void setPh(Double ph) { this.ph = ph; }
    public Double getNitrogen() { return nitrogen; }
    public void setNitrogen(Double nitrogen) { this.nitrogen = nitrogen; }
    public Double getPhosphorus() { return phosphorus; }
    public void setPhosphorus(Double phosphorus) { this.phosphorus = phosphorus; }
    public Double getPotassium() { return potassium; }
    public void setPotassium(Double potassium) { this.potassium = potassium; }
    public Double getTemperature() { return temperature; }
    public void setTemperature(Double temperature) { this.temperature = temperature; }
    public Double getHumidity() { return humidity; }
    public void setHumidity(Double humidity) { this.humidity = humidity; }
    public Double getRainfall() { return rainfall; }
    public void setRainfall(Double rainfall) { this.rainfall = rainfall; }
    public String getTopCrop() { return topCrop; }
    public void setTopCrop(String topCrop) { this.topCrop = topCrop; }
    public Double getTopSuitability() { return topSuitability; }
    public void setTopSuitability(Double topSuitability) { this.topSuitability = topSuitability; }
    public String getResultsJson() { return resultsJson; }
    public void setResultsJson(String resultsJson) { this.resultsJson = resultsJson; }
    public String getModelType() { return modelType; }
    public void setModelType(String modelType) { this.modelType = modelType; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
