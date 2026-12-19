package com.agrimind.repository;

import com.agrimind.entity.Farm;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FarmRepository extends JpaRepository<Farm, Long> {
    List<Farm> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Farm> findByIdAndUserId(Long id, Long userId);
    long countByUserId(Long userId);
}
