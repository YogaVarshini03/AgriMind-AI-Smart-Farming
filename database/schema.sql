-- ============================================================================
-- AgriMind – AI-Based Crop Health Prediction and Smart Farming Assistance System
-- MySQL 8.0+ Production Database Schema
-- ============================================================================

CREATE DATABASE IF NOT EXISTS agrimind_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE agrimind_db;

-- 1. Roles
CREATE TABLE IF NOT EXISTS roles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(30) NOT NULL UNIQUE,
  description VARCHAR(180) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Users
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  role_id BIGINT NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(24) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  state VARCHAR(80) NULL,
  district VARCHAR(80) NULL,
  village VARCHAR(100) NULL,
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
  farming_experience_years INT NULL DEFAULT 0,
  land_size_acres DECIMAL(10,2) NULL DEFAULT 0.00,
  primary_crop VARCHAR(80) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id),
  INDEX idx_users_email (email),
  INDEX idx_users_phone (phone),
  INDEX idx_users_role (role_id)
) ENGINE=InnoDB;

-- 3. Password Reset OTPs
CREATE TABLE IF NOT EXISTS password_reset_otps (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(160) NOT NULL,
  otp_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_otp_email (email)
) ENGINE=InnoDB;

-- 4. Farms
CREATE TABLE IF NOT EXISTS farms (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  name VARCHAR(120) NOT NULL,
  location VARCHAR(180) NOT NULL,
  state VARCHAR(80) NULL,
  district VARCHAR(80) NULL,
  area_acres DECIMAL(10,2) NOT NULL,
  soil_type VARCHAR(60) NULL,
  irrigation_method VARCHAR(60) NULL,
  latitude DECIMAL(9,6) NULL,
  longitude DECIMAL(9,6) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_farms_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_farms_user (user_id)
) ENGINE=InnoDB;

-- 5. Crops
CREATE TABLE IF NOT EXISTS crops (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  farm_id BIGINT NOT NULL,
  crop_name VARCHAR(80) NOT NULL,
  variety VARCHAR(80) NULL,
  sowing_date DATE NULL,
  expected_harvest_date DATE NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'GROWING',
  area_acres DECIMAL(10,2) NULL,
  health_score DECIMAL(5,2) DEFAULT 85.00,
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_crops_farm FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE,
  INDEX idx_crops_farm (farm_id),
  INDEX idx_crops_status (status)
) ENGINE=InnoDB;

-- 6. Crop Diseases Reference Catalog
CREATE TABLE IF NOT EXISTS crop_diseases (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  disease_name VARCHAR(120) NOT NULL UNIQUE,
  crop_category VARCHAR(80) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  description TEXT NOT NULL,
  causes TEXT NULL,
  symptoms TEXT NULL,
  organic_treatment TEXT NULL,
  chemical_guidance TEXT NULL,
  preventive_measures TEXT NULL,
  safety_precautions TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 7. Disease Predictions
CREATE TABLE IF NOT EXISTS disease_predictions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  farm_id BIGINT NULL,
  crop_type VARCHAR(80) NOT NULL,
  predicted_disease VARCHAR(120) NOT NULL,
  confidence_score DECIMAL(5,2) NOT NULL,
  health_status VARCHAR(80) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  leaf_health_score DECIMAL(5,2) NULL,
  model_type VARCHAR(60) NOT NULL,
  is_demo_model BOOLEAN NOT NULL DEFAULT TRUE,
  image_filename VARCHAR(255) NULL,
  description TEXT NULL,
  recommended_treatment TEXT NULL,
  organic_options TEXT NULL,
  chemical_info TEXT NULL,
  preventive_measures TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pred_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_pred_farm FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL,
  INDEX idx_pred_user (user_id),
  INDEX idx_pred_created (created_at)
) ENGINE=InnoDB;

-- 8. Soil Analysis
CREATE TABLE IF NOT EXISTS soil_analysis (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  farm_id BIGINT NULL,
  crop_target VARCHAR(80) NOT NULL,
  soil_type VARCHAR(60) NOT NULL,
  ph DECIMAL(4,2) NOT NULL,
  nitrogen DECIMAL(7,2) NOT NULL,
  phosphorus DECIMAL(7,2) NOT NULL,
  potassium DECIMAL(7,2) NOT NULL,
  moisture_percent DECIMAL(5,2) NOT NULL,
  organic_carbon DECIMAL(5,2) NOT NULL,
  health_score DECIMAL(5,2) NOT NULL,
  deficiencies TEXT NULL,
  recommendations TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_soil_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_soil_farm FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL,
  INDEX idx_soil_user (user_id),
  INDEX idx_soil_created (created_at)
) ENGINE=InnoDB;

-- 9. Crop Recommendations
CREATE TABLE IF NOT EXISTS crop_recommendations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  soil_type VARCHAR(60) NULL,
  season VARCHAR(40) NULL,
  location VARCHAR(120) NULL,
  ph DECIMAL(4,2) NOT NULL,
  nitrogen DECIMAL(7,2) NOT NULL,
  phosphorus DECIMAL(7,2) NOT NULL,
  potassium DECIMAL(7,2) NOT NULL,
  temperature DECIMAL(5,2) NOT NULL,
  humidity DECIMAL(5,2) NOT NULL,
  rainfall DECIMAL(7,2) NOT NULL,
  top_crop VARCHAR(80) NOT NULL,
  top_suitability DECIMAL(5,2) NOT NULL,
  results_json JSON NOT NULL,
  model_type VARCHAR(60) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_croprec_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_croprec_user (user_id)
) ENGINE=InnoDB;

-- 10. Weather Records
CREATE TABLE IF NOT EXISTS weather_records (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  location_name VARCHAR(120) NOT NULL,
  temperature_c DECIMAL(5,2) NOT NULL,
  humidity_percent DECIMAL(5,2) NOT NULL,
  rainfall_mm DECIMAL(6,2) NOT NULL,
  wind_speed_kmh DECIMAL(6,2) NOT NULL,
  weather_condition VARCHAR(80) NOT NULL,
  data_source VARCHAR(40) NOT NULL,
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_weather_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_weather_location (location_name)
) ENGINE=InnoDB;

-- 11. Irrigation Records
CREATE TABLE IF NOT EXISTS irrigation_records (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  farm_id BIGINT NULL,
  crop_name VARCHAR(80) NOT NULL,
  irrigation_method VARCHAR(60) NOT NULL,
  soil_moisture_percent DECIMAL(5,2) NOT NULL,
  water_liters DECIMAL(12,2) NOT NULL,
  duration_minutes INT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
  scheduled_date DATE NOT NULL,
  notes VARCHAR(255) NULL,
  is_simulated_sensor BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_irr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_irr_farm FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL,
  INDEX idx_irr_user (user_id),
  INDEX idx_irr_date (scheduled_date)
) ENGINE=InnoDB;

-- 12. Fertilizer Records
CREATE TABLE IF NOT EXISTS fertilizer_records (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  farm_id BIGINT NULL,
  crop_name VARCHAR(80) NOT NULL,
  nitrogen DECIMAL(7,2) NOT NULL,
  phosphorus DECIMAL(7,2) NOT NULL,
  potassium DECIMAL(7,2) NOT NULL,
  ph DECIMAL(4,2) NOT NULL,
  deficiencies TEXT NULL,
  recommended_categories TEXT NULL,
  organic_alternatives TEXT NULL,
  application_timing TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_fert_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_fert_farm FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL,
  INDEX idx_fert_user (user_id)
) ENGINE=InnoDB;

-- 13. Farming Tasks
CREATE TABLE IF NOT EXISTS farming_tasks (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  farm_id BIGINT NULL,
  title VARCHAR(140) NOT NULL,
  category VARCHAR(40) NOT NULL,
  due_date DATE NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  notes VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_task_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_task_farm FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL,
  INDEX idx_task_user (user_id),
  INDEX idx_task_due (due_date)
) ENGINE=InnoDB;

-- 14. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  title VARCHAR(140) NOT NULL,
  message TEXT NOT NULL,
  category VARCHAR(40) NOT NULL,
  severity VARCHAR(20) NOT NULL DEFAULT 'INFO',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notif_user (user_id),
  INDEX idx_notif_read (is_read)
) ENGINE=InnoDB;

-- 15. Market Prices
CREATE TABLE IF NOT EXISTS market_prices (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  crop_name VARCHAR(80) NOT NULL,
  market_name VARCHAR(120) NOT NULL,
  state VARCHAR(80) NOT NULL,
  price_per_quintal DECIMAL(10,2) NOT NULL,
  min_price DECIMAL(10,2) NULL,
  max_price DECIMAL(10,2) NULL,
  trend VARCHAR(20) NOT NULL DEFAULT 'STABLE',
  change_percent DECIMAL(5,2) DEFAULT 0.00,
  price_date DATE NOT NULL,
  is_sample_data BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_market_crop (crop_name),
  INDEX idx_market_date (price_date)
) ENGINE=InnoDB;
