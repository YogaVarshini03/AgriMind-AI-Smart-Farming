package com.agrimind.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public final class ApiDtos {
    private ApiDtos() {}

    public record LoginRequest(
        @NotBlank(message = "Email or phone is required") String identifier,
        @NotBlank(message = "Password is required") String password
    ) {}

    public record RegisterRequest(
        @NotBlank(message = "Full name is required") @Size(min = 2, max = 120) String fullName,
        @NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email,
        @NotBlank(message = "Phone number is required") @Pattern(regexp = "^[0-9+\\-\\s]{8,20}$", message = "Invalid phone number") String phone,
        @NotBlank(message = "Password is required") @Size(min = 6, max = 100, message = "Password must be at least 6 characters") String password,
        String state,
        String district,
        String village,
        String preferredLanguage,
        Integer farmingExperienceYears,
        Double landSizeAcres,
        String primaryCrop,
        String role
    ) {}

    public record ForgotPasswordRequest(
        @NotBlank @Email String email
    ) {}

    public record VerifyOtpRequest(
        @NotBlank @Email String email,
        @NotBlank String otp
    ) {}

    public record ResetPasswordRequest(
        @NotBlank @Email String email,
        @NotBlank String otp,
        @NotBlank @Size(min = 6, max = 100) String newPassword
    ) {}

    public record ProfileUpdateRequest(
        @NotBlank String fullName,
        String phone,
        String state,
        String district,
        String village,
        String preferredLanguage,
        Integer farmingExperienceYears,
        Double landSizeAcres,
        String primaryCrop
    ) {}

    public record UserDto(
        Long id, String fullName, String email, String phone, String role,
        String state, String district, String village, String preferredLanguage,
        Integer farmingExperienceYears, Double landSizeAcres, String primaryCrop,
        Boolean isActive
    ) {}

    public record AuthResponse(String token, UserDto user) {}

    public record FarmRequest(
        @NotBlank String name,
        @NotBlank String location,
        String state,
        String district,
        @NotNull @Positive Double areaAcres,
        String soilType,
        String irrigationMethod,
        Double latitude,
        Double longitude
    ) {}

    public record CropRequest(
        @NotNull Long farmId,
        @NotBlank String cropName,
        String variety,
        LocalDate sowingDate,
        LocalDate expectedHarvestDate,
        String status,
        Double areaAcres,
        Double healthScore,
        String notes
    ) {}

    public record SoilRequest(
        Long farmId,
        @NotBlank String cropTarget,
        @NotBlank String soilType,
        @NotNull @DecimalMin("2.5") @DecimalMax("10.5") Double ph,
        @NotNull @DecimalMin("0") @DecimalMax("400") Double nitrogen,
        @NotNull @DecimalMin("0") @DecimalMax("400") Double phosphorus,
        @NotNull @DecimalMin("0") @DecimalMax("400") Double potassium,
        @NotNull @DecimalMin("0") @DecimalMax("100") Double moisturePercent,
        @NotNull @DecimalMin("0") @DecimalMax("10") Double organicCarbon
    ) {}

    public record CropRecommendationRequest(
        String soilType,
        String season,
        String location,
        @NotNull @DecimalMin("2.5") @DecimalMax("10.5") Double ph,
        @NotNull @DecimalMin("0") @DecimalMax("300") Double nitrogen,
        @NotNull @DecimalMin("0") @DecimalMax("300") Double phosphorus,
        @NotNull @DecimalMin("0") @DecimalMax("350") Double potassium,
        @NotNull @DecimalMin("-5") @DecimalMax("55") Double temperature,
        @NotNull @DecimalMin("0") @DecimalMax("100") Double humidity,
        @NotNull @DecimalMin("0") @DecimalMax("600") Double rainfall
    ) {}

    public record IrrigationRequest(
        Long farmId,
        @NotBlank String cropName,
        @NotBlank String irrigationMethod,
        @NotNull @DecimalMin("0") @DecimalMax("100") Double soilMoisturePercent,
        @NotNull @Positive Double waterLiters,
        @NotNull @Positive Integer durationMinutes,
        String status,
        @NotNull LocalDate scheduledDate,
        String notes,
        Boolean isSimulatedSensor
    ) {}

    public record FertilizerRequest(
        Long farmId,
        @NotBlank String cropName,
        @NotNull @DecimalMin("0") @DecimalMax("400") Double nitrogen,
        @NotNull @DecimalMin("0") @DecimalMax("400") Double phosphorus,
        @NotNull @DecimalMin("0") @DecimalMax("400") Double potassium,
        @NotNull @DecimalMin("2.5") @DecimalMax("10.5") Double ph
    ) {}

    public record TaskRequest(
        Long farmId,
        @NotBlank String title,
        @NotBlank String category,
        @NotNull LocalDate dueDate,
        String priority,
        String status,
        String notes
    ) {}

    public record AdminUserStatusRequest(@NotNull Boolean isActive) {}
    public record AdminRoleUpdateRequest(@NotBlank String role) {}
}
