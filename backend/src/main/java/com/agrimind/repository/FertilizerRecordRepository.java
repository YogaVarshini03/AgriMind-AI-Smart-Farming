package com.agrimind.repository;

import com.agrimind.entity.FertilizerRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FertilizerRecordRepository extends JpaRepository<FertilizerRecord, Long> {
    List<FertilizerRecord> findByUserIdOrderByCreatedAtDesc(Long userId);
}
