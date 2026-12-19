package com.agrimind.repository;

import com.agrimind.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WeatherRecordRepository extends JpaRepository<WeatherRecord, Long> {
    List<WeatherRecord> findTop10ByOrderByRecordedAtDesc();
}
