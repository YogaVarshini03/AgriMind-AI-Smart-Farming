package com.agrimind.controller;

import com.agrimind.dto.ApiDtos.ProfileUpdateRequest;
import com.agrimind.dto.ApiDtos.UserDto;
import com.agrimind.entity.User;
import com.agrimind.repository.UserRepository;
import com.agrimind.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final CurrentUserService currentUser;
    private final UserRepository userRepo;

    public ProfileController(CurrentUserService currentUser, UserRepository userRepo) {
        this.currentUser = currentUser;
        this.userRepo = userRepo;
    }

    @GetMapping
    public UserDto me() {
        return CurrentUserService.toDto(currentUser.getCurrentUser());
    }

    @PutMapping
    public UserDto update(@Valid @RequestBody ProfileUpdateRequest req) {
        User u = currentUser.getCurrentUser();
        u.setFullName(req.fullName().trim());
        if (req.phone() != null && !req.phone().isBlank()) u.setPhone(req.phone().trim());
        if (req.state() != null) u.setState(req.state());
        if (req.district() != null) u.setDistrict(req.district());
        if (req.village() != null) u.setVillage(req.village());
        if (req.preferredLanguage() != null && !req.preferredLanguage().isBlank()) u.setPreferredLanguage(req.preferredLanguage());
        if (req.farmingExperienceYears() != null) u.setFarmingExperienceYears(req.farmingExperienceYears());
        if (req.landSizeAcres() != null) u.setLandSizeAcres(req.landSizeAcres());
        if (req.primaryCrop() != null) u.setPrimaryCrop(req.primaryCrop());
        return CurrentUserService.toDto(userRepo.save(u));
    }
}
