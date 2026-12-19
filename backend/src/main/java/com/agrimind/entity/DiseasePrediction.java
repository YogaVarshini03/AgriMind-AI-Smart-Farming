package com.agrimind.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "disease_predictions", indexes = {
    @Index(name = "idx_pred_user", columnList = "user_id"),
    @Index(name = "idx_pred_created", columnList = "created_at")
})
public class DiseasePrediction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "farm_id")
    private Farm farm;

    @Column(name = "crop_type", nullable = false, length = 80)
    private String cropType;

    @Column(name = "predicted_disease", nullable = false, length = 120)
    private String predictedDisease;

    @Column(name = "confidence_score", nullable = false)
    private Double confidenceScore;

    @Column(name = "health_status", nullable = false, length = 80)
    private String healthStatus;

    @Column(nullable = false, length = 20)
    private String severity;

    @Column(name = "leaf_health_score")
    private Double leafHealthScore;

    @Column(name = "model_type", nullable = false, length = 60)
    private String modelType;

    @Column(name = "is_demo_model", nullable = false)
    private Boolean isDemoModel = true;

    @Column(name = "image_filename", length = 255)
    private String imageFilename;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "recommended_treatment", columnDefinition = "TEXT")
    private String recommendedTreatment;

    @Column(name = "organic_options", columnDefinition = "TEXT")
    private String organicOptions;

    @Column(name = "chemical_info", columnDefinition = "TEXT")
    private String chemicalInfo;

    @Column(name = "preventive_measures", columnDefinition = "TEXT")
    private String preventiveMeasures;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Farm getFarm() { return farm; }
    public void setFarm(Farm farm) { this.farm = farm; }
    public String getCropType() { return cropType; }
    public void setCropType(String cropType) { this.cropType = cropType; }
    public String getPredictedDisease() { return predictedDisease; }
    public void setPredictedDisease(String predictedDisease) { this.predictedDisease = predictedDisease; }
    public Double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(Double confidenceScore) { this.confidenceScore = confidenceScore; }
    public String getHealthStatus() { return healthStatus; }
    public void setHealthStatus(String healthStatus) { this.healthStatus = healthStatus; }
    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }
    public Double getLeafHealthScore() { return leafHealthScore; }
    public void setLeafHealthScore(Double leafHealthScore) { this.leafHealthScore = leafHealthScore; }
    public String getModelType() { return modelType; }
    public void setModelType(String modelType) { this.modelType = modelType; }
    public Boolean getIsDemoModel() { return isDemoModel; }
    public void setIsDemoModel(Boolean isDemoModel) { this.isDemoModel = isDemoModel; }
    public String getImageFilename() { return imageFilename; }
    public void setImageFilename(String imageFilename) { this.imageFilename = imageFilename; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getRecommendedTreatment() { return recommendedTreatment; }
    public void setRecommendedTreatment(String recommendedTreatment) { this.recommendedTreatment = recommendedTreatment; }
    public String getOrganicOptions() { return organicOptions; }
    public void setOrganicOptions(String organicOptions) { this.organicOptions = organicOptions; }
    public String getChemicalInfo() { return chemicalInfo; }
    public void setChemicalInfo(String chemicalInfo) { this.chemicalInfo = chemicalInfo; }
    public String getPreventiveMeasures() { return preventiveMeasures; }
    public void setPreventiveMeasures(String preventiveMeasures) { this.preventiveMeasures = preventiveMeasures; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
