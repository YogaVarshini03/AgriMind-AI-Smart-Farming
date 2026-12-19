package com.agrimind.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "market_prices", indexes = {
    @Index(name = "idx_market_crop", columnList = "crop_name")
})
public class MarketPrice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "crop_name", nullable = false, length = 80)
    private String cropName;

    @Column(name = "market_name", nullable = false, length = 120)
    private String marketName;

    @Column(nullable = false, length = 80)
    private String state;

    @Column(name = "price_per_quintal", nullable = false)
    private Double pricePerQuintal;

    @Column(name = "min_price")
    private Double minPrice;

    @Column(name = "max_price")
    private Double maxPrice;

    @Column(nullable = false, length = 20)
    private String trend = "STABLE";

    @Column(name = "change_percent")
    private Double changePercent = 0.0;

    @Column(name = "price_date", nullable = false)
    private LocalDate priceDate;

    @Column(name = "is_sample_data", nullable = false)
    private Boolean isSampleData = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCropName() { return cropName; }
    public void setCropName(String cropName) { this.cropName = cropName; }
    public String getMarketName() { return marketName; }
    public void setMarketName(String marketName) { this.marketName = marketName; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public Double getPricePerQuintal() { return pricePerQuintal; }
    public void setPricePerQuintal(Double pricePerQuintal) { this.pricePerQuintal = pricePerQuintal; }
    public Double getMinPrice() { return minPrice; }
    public void setMinPrice(Double minPrice) { this.minPrice = minPrice; }
    public Double getMaxPrice() { return maxPrice; }
    public void setMaxPrice(Double maxPrice) { this.maxPrice = maxPrice; }
    public String getTrend() { return trend; }
    public void setTrend(String trend) { this.trend = trend; }
    public Double getChangePercent() { return changePercent; }
    public void setChangePercent(Double changePercent) { this.changePercent = changePercent; }
    public LocalDate getPriceDate() { return priceDate; }
    public void setPriceDate(LocalDate priceDate) { this.priceDate = priceDate; }
    public Boolean getIsSampleData() { return isSampleData; }
    public void setIsSampleData(Boolean isSampleData) { this.isSampleData = isSampleData; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
