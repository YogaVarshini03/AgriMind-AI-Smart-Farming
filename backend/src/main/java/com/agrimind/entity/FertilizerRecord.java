package com.agrimind.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "fertilizer_records", indexes = {
    @Index(name = "idx_fert_user", columnList = "user_id")
})
public class FertilizerRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "farm_id")
    private Farm farm;

    @Column(name = "crop_name", nullable = false, length = 80)
    private String cropName;

    @Column(nullable = false)
    private Double nitrogen;
    @Column(nullable = false)
    private Double phosphorus;
    @Column(nullable = false)
    private Double potassium;
    @Column(nullable = false)
    private Double ph;

    @Column(columnDefinition = "TEXT")
    private String deficiencies;

    @Column(name = "recommended_categories", columnDefinition = "TEXT")
    private String recommendedCategories;

    @Column(name = "organic_alternatives", columnDefinition = "TEXT")
    private String organicAlternatives;

    @Column(name = "application_timing", columnDefinition = "TEXT")
    private String applicationTiming;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Farm getFarm() { return farm; }
    public void setFarm(Farm farm) { this.farm = farm; }
    public String getCropName() { return cropName; }
    public void setCropName(String cropName) { this.cropName = cropName; }
    public Double getNitrogen() { return nitrogen; }
    public void setNitrogen(Double nitrogen) { this.nitrogen = nitrogen; }
    public Double getPhosphorus() { return phosphorus; }
    public void setPhosphorus(Double phosphorus) { this.phosphorus = phosphorus; }
    public Double getPotassium() { return potassium; }
    public void setPotassium(Double potassium) { this.potassium = potassium; }
    public Double getPh() { return ph; }
    public void setPh(Double ph) { this.ph = ph; }
    public String getDeficiencies() { return deficiencies; }
    public void setDeficiencies(String deficiencies) { this.deficiencies = deficiencies; }
    public String getRecommendedCategories() { return recommendedCategories; }
    public void setRecommendedCategories(String recommendedCategories) { this.recommendedCategories = recommendedCategories; }
    public String getOrganicAlternatives() { return organicAlternatives; }
    public void setOrganicAlternatives(String organicAlternatives) { this.organicAlternatives = organicAlternatives; }
    public String getApplicationTiming() { return applicationTiming; }
    public void setApplicationTiming(String applicationTiming) { this.applicationTiming = applicationTiming; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
