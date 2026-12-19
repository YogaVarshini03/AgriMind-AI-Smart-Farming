package com.agrimind.repository;

import com.agrimind.entity.FarmingTask;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FarmingTaskRepository extends JpaRepository<FarmingTask, Long> {
    List<FarmingTask> findByUserIdOrderByDueDateAsc(Long userId);
}
