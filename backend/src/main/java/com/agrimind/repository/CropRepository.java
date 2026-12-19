package com.agrimind.repository;

import com.agrimind.entity.Crop;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CropRepository extends JpaRepository<Crop, Long> {
    List<Crop> findByFarmUserIdOrderByCreatedAtDesc(Long userId);
    List<Crop> findByFarmId(Long farmId);
}
