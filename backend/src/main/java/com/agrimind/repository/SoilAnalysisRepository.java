package com.agrimind.repository;

import com.agrimind.entity.SoilAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SoilAnalysisRepository extends JpaRepository<SoilAnalysis, Long> {
    List<SoilAnalysis> findByUserIdOrderByCreatedAtDesc(Long userId);
}
