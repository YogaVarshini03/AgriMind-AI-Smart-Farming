package com.agrimind.service;

import com.agrimind.dto.ApiDtos.*;
import com.agrimind.entity.Notification;
import com.agrimind.entity.PasswordResetOtp;
import com.agrimind.entity.Role;
import com.agrimind.entity.User;
import com.agrimind.exception.ApiException;
import com.agrimind.repository.NotificationRepository;
import com.agrimind.repository.PasswordResetOtpRepository;
import com.agrimind.repository.RoleRepository;
import com.agrimind.repository.UserRepository;
import com.agrimind.security.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;

@Service
public class AuthService {
    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final PasswordResetOtpRepository otpRepo;
    private final NotificationRepository notifRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final SecureRandom random = new SecureRandom();

    public AuthService(UserRepository userRepo, RoleRepository roleRepo,
                       PasswordResetOtpRepository otpRepo, NotificationRepository notifRepo,
                       PasswordEncoder encoder, JwtService jwtService) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.otpRepo = otpRepo;
        this.notifRepo = notifRepo;
        this.encoder = encoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        String phone = req.phone().trim();

        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        if (userRepo.existsByPhone(phone)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this phone number already exists.");
        }

        // Prevent self-escalation to ADMIN during public signup unless explicitly seeded
        String requestedRole = (req.role() == null || req.role().isBlank()) ? "FARMER" : req.role().trim().toUpperCase();
        if ("ADMIN".equals(requestedRole)) {
            requestedRole = "FARMER";
        }
        if (!"FARMER".equals(requestedRole) && !"EXPERT".equals(requestedRole)) {
            requestedRole = "FARMER";
        }
        String finalRoleName = requestedRole;
        Role role = roleRepo.findByName(finalRoleName)
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Role missing: " + finalRoleName));

        User u = new User();
        u.setRole(role);
        u.setFullName(req.fullName().trim());
        u.setEmail(email);
        u.setPhone(phone);
        u.setPasswordHash(encoder.encode(req.password()));
        u.setState(req.state());
        u.setDistrict(req.district());
        u.setVillage(req.village());
        u.setPreferredLanguage(req.preferredLanguage() != null && !req.preferredLanguage().isBlank() ? req.preferredLanguage() : "en");
        u.setFarmingExperienceYears(req.farmingExperienceYears() != null ? req.farmingExperienceYears() : 0);
        u.setLandSizeAcres(req.landSizeAcres() != null ? req.landSizeAcres() : 0.0);
        u.setPrimaryCrop(req.primaryCrop());
        u.setIsActive(true);
        userRepo.save(u);

        Notification welcome = new Notification();
        welcome.setUser(u);
        welcome.setTitle("Welcome to AgriMind!");
        welcome.setMessage("Your account is ready. Add your first farm, scan crop leaves for disease screening, or check soil & weather insights.");
        welcome.setCategory("SYSTEM");
        welcome.setSeverity("INFO");
        notifRepo.save(welcome);

        return new AuthResponse(jwtService.generateToken(u), CurrentUserService.toDto(u));
    }

    public AuthResponse login(LoginRequest req) {
        String id = req.identifier().trim();
        User u = userRepo.findByEmailIgnoreCase(id)
                .or(() -> userRepo.findByPhone(id))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email/phone or password."));

        if (!Boolean.TRUE.equals(u.getIsActive())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account has been deactivated. Contact support.");
        }
        if (!encoder.matches(req.password(), u.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email/phone or password.");
        }
        return new AuthResponse(jwtService.generateToken(u), CurrentUserService.toDto(u));
    }

    @Transactional
    public Map<String, Object> requestPasswordReset(ForgotPasswordRequest req) {
        String email = req.email().trim().toLowerCase();
        boolean exists = userRepo.existsByEmailIgnoreCase(email);
        if (!exists) {
            return Map.of(
                    "message", "If an account exists with this email, a verification OTP has been generated.",
                    "demoMode", true
            );
        }
        String otp = String.format("%06d", random.nextInt(1_000_000));
        PasswordResetOtp entity = new PasswordResetOtp();
        entity.setEmail(email);
        entity.setOtpHash(encoder.encode(otp));
        entity.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        entity.setUsed(false);
        otpRepo.save(entity);

        log.info("[AgriMind Demo Mail] Password reset OTP for {}: {} (expires in 10 min)", email, otp);
        return Map.of(
                "message", "OTP generated. Because SMTP is not configured in local dev mode, your demo OTP is shown below.",
                "demoMode", true,
                "demoOtp", otp,
                "expiresInMinutes", 10
        );
    }

    public Map<String, Object> verifyOtp(VerifyOtpRequest req) {
        PasswordResetOtp record = otpRepo.findTopByEmailIgnoreCaseAndUsedFalseOrderByCreatedAtDesc(req.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "No active OTP found for this email."));
        if (record.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OTP has expired. Please request a new one.");
        }
        if (!encoder.matches(req.otp().trim(), record.getOtpHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid OTP code.");
        }
        return Map.of("verified", true, "message", "OTP verified successfully.");
    }

    @Transactional
    public Map<String, Object> resetPassword(ResetPasswordRequest req) {
        String email = req.email().trim().toLowerCase();
        PasswordResetOtp record = otpRepo.findTopByEmailIgnoreCaseAndUsedFalseOrderByCreatedAtDesc(email)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "No active OTP found for this email."));
        if (record.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OTP has expired. Please request a new one.");
        }
        if (!encoder.matches(req.otp().trim(), record.getOtpHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid OTP code.");
        }
        User user = userRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found."));
        user.setPasswordHash(encoder.encode(req.newPassword()));
        userRepo.save(user);
        record.setUsed(true);
        otpRepo.save(record);
        return Map.of("success", true, "message", "Password reset successfully. You can now sign in.");
    }
}
