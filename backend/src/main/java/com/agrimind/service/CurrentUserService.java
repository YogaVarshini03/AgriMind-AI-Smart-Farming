package com.agrimind.service;

import com.agrimind.dto.ApiDtos.UserDto;
import com.agrimind.entity.User;
import com.agrimind.exception.ApiException;
import com.agrimind.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {
    private final UserRepository userRepository;

    public CurrentUserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Not authenticated.");
        }
        return userRepository.findByEmailIgnoreCase(auth.getName())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User session no longer valid."));
    }

    public static UserDto toDto(User u) {
        return new UserDto(
                u.getId(), u.getFullName(), u.getEmail(), u.getPhone(),
                u.getRole().getName(), u.getState(), u.getDistrict(), u.getVillage(),
                u.getPreferredLanguage(), u.getFarmingExperienceYears(),
                u.getLandSizeAcres(), u.getPrimaryCrop(), u.getIsActive()
        );
    }
}
