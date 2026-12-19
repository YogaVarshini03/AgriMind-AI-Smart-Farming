package com.agrimind.repository;

import com.agrimind.entity.CropRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CropRecommendationRepository extends JpaRepository<CropRecommendation, Long> {
    List<CropRecommendation> findByUserIdOrderByCreatedAtDesc(Long userId);
}
