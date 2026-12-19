package com.agrimind.controller;

import com.agrimind.entity.Notification;
import com.agrimind.entity.User;
import com.agrimind.exception.ApiException;
import com.agrimind.repository.NotificationRepository;
import com.agrimind.service.CurrentUserService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final CurrentUserService currentUser;
    private final NotificationRepository repo;

    public NotificationController(CurrentUserService currentUser, NotificationRepository repo) {
        this.currentUser = currentUser;
        this.repo = repo;
    }

    @GetMapping
    public Map<String, Object> list() {
        User u = currentUser.getCurrentUser();
        List<Notification> items = repo.findByUserIdOrderByCreatedAtDesc(u.getId());
        long unread = items.stream().filter(n -> !Boolean.TRUE.equals(n.getIsRead())).count();
        return Map.of(
                "unreadCount", unread,
                "items", items.stream().map(n -> Map.of(
                        "id", n.getId(),
                        "title", n.getTitle(),
                        "message", n.getMessage(),
                        "category", n.getCategory(),
                        "severity", n.getSeverity(),
                        "isRead", n.getIsRead(),
                        "createdAt", n.getCreatedAt().toString()
                )).toList()
        );
    }

    @PatchMapping("/{id}/read")
    public Map<String, Object> markRead(@PathVariable Long id) {
        User u = currentUser.getCurrentUser();
        Notification n = repo.findById(id)
                .filter(item -> item.getUser().getId().equals(u.getId()))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found."));
        n.setIsRead(true);
        repo.save(n);
        return Map.of("id", n.getId(), "isRead", true);
    }

    @PatchMapping("/read-all")
    public Map<String, Object> markAllRead() {
        User u = currentUser.getCurrentUser();
        List<Notification> items = repo.findByUserIdOrderByCreatedAtDesc(u.getId());
        items.forEach(n -> n.setIsRead(true));
        repo.saveAll(items);
        return Map.of("updated", items.size());
    }
}
