package com.agrimind.controller;

import com.agrimind.dto.ApiDtos.TaskRequest;
import com.agrimind.entity.Farm;
import com.agrimind.entity.FarmingTask;
import com.agrimind.entity.User;
import com.agrimind.exception.ApiException;
import com.agrimind.repository.FarmRepository;
import com.agrimind.repository.FarmingTaskRepository;
import com.agrimind.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final CurrentUserService currentUser;
    private final FarmingTaskRepository repo;
    private final FarmRepository farmRepo;

    public TaskController(CurrentUserService currentUser, FarmingTaskRepository repo, FarmRepository farmRepo) {
        this.currentUser = currentUser;
        this.repo = repo;
        this.farmRepo = farmRepo;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<Map<String, Object>> list() {
        User u = currentUser.getCurrentUser();
        return repo.findByUserIdOrderByDueDateAsc(u.getId()).stream().map(this::toMap).toList();
    }

    @PostMapping
    public Map<String, Object> create(@Valid @RequestBody TaskRequest req) {
        User u = currentUser.getCurrentUser();
        FarmingTask t = new FarmingTask();
        t.setUser(u);
        if (req.farmId() != null) {
            Farm f = farmRepo.findByIdAndUserId(req.farmId(), u.getId()).orElse(null);
            t.setFarm(f);
        }
        t.setTitle(req.title().trim());
        t.setCategory(req.category());
        t.setDueDate(req.dueDate());
        t.setPriority(req.priority() != null ? req.priority() : "MEDIUM");
        t.setStatus(req.status() != null ? req.status() : "PENDING");
        t.setNotes(req.notes());
        return toMap(repo.save(t));
    }

    @PatchMapping("/{id}/toggle")
    public Map<String, Object> toggle(@PathVariable Long id) {
        User u = currentUser.getCurrentUser();
        FarmingTask t = repo.findById(id)
                .filter(item -> item.getUser().getId().equals(u.getId()))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found."));
        t.setStatus("COMPLETED".equalsIgnoreCase(t.getStatus()) ? "PENDING" : "COMPLETED");
        return toMap(repo.save(t));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        User u = currentUser.getCurrentUser();
        FarmingTask t = repo.findById(id)
                .filter(item -> item.getUser().getId().equals(u.getId()))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found."));
        repo.delete(t);
        return Map.of("deleted", true);
    }

    private Map<String, Object> toMap(FarmingTask t) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", t.getId());
        m.put("farmName", t.getFarm() != null ? t.getFarm().getName() : "All Farms");
        m.put("title", t.getTitle());
        m.put("category", t.getCategory());
        m.put("dueDate", t.getDueDate().toString());
        m.put("priority", t.getPriority());
        m.put("status", t.getStatus());
        m.put("notes", t.getNotes());
        return m;
    }
}
