package com.agrimind.repository;

import com.agrimind.entity.CropDisease;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CropDiseaseRepository extends JpaRepository<CropDisease, Long> {
    Optional<CropDisease> findByDiseaseNameIgnoreCase(String name);
}
