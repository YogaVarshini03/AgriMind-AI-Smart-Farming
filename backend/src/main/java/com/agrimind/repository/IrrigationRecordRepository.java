package com.agrimind.repository;

import com.agrimind.entity.IrrigationRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IrrigationRecordRepository extends JpaRepository<IrrigationRecord, Long> {
    List<IrrigationRecord> findByUserIdOrderByScheduledDateDesc(Long userId);
}
