package com.agrimind.repository;

import com.agrimind.entity.DiseasePrediction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DiseasePredictionRepository extends JpaRepository<DiseasePrediction, Long> {
    List<DiseasePrediction> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<DiseasePrediction> findAllByOrderByCreatedAtDesc();
    long countBySeverityIn(List<String> severities);
}
