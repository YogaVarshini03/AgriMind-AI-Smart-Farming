-- ============================================================================
-- AgriMind Sample Seed Data (DEMO / SAMPLE DATA ONLY)
-- Default demo credentials (BCrypt hash is generated automatically by Spring
-- Boot DataSeeder on first startup):
--   Farmer: farmer@agrimind.demo / Demo@1234
--   Expert: expert@agrimind.demo / Demo@1234
--   Admin:  admin@agrimind.demo  / Admin@1234
-- ============================================================================

USE agrimind_db;

INSERT IGNORE INTO roles (name, description) VALUES
  ('FARMER', 'Standard farmer user managing farms, AI scans, irrigation, and tasks'),
  ('EXPERT', 'Agricultural expert reviewing crop predictions and guiding farmers'),
  ('ADMIN',  'Platform administrator managing users, analytics, and system health');

INSERT IGNORE INTO crop_diseases (disease_name, crop_category, severity, description, causes, symptoms, organic_treatment, chemical_guidance, preventive_measures, safety_precautions) VALUES
  ('Healthy Leaf', 'All Crops', 'NONE', 'Uniform healthy green chlorophyll coloration with no visible lesions.', 'Balanced nutrients and moisture.', 'Intact green foliage.', 'Continue compost and neem preventive care.', 'No chemical input required.', 'Weekly crop scouting.', 'Follow IPM principles.'),
  ('Early Blight', 'Tomato / Potato', 'MEDIUM', 'Fungal disease (Alternaria solani) causing concentric target-ring brown lesions.', 'Warm humid nights and crop debris.', 'Dark brown concentric spots with yellow halos.', 'Prune lower leaves; Trichoderma viride; neem oil.', 'Rotate registered multi-site protectant fungicide categories per KVK label.', '2–3 year crop rotation; drip irrigation; mulching.', 'Wear PPE and follow pre-harvest intervals.'),
  ('Late Blight', 'Potato / Tomato', 'HIGH', 'Aggressive Phytophthora infestans water-mold outbreak during cool wet spells.', 'Prolonged leaf wetness >12h and high humidity.', 'Dark water-soaked lesions expanding rapidly.', 'Immediate removal of infected tissue; organic copper protectants.', 'Reference official KVK anti-oomycete systemic fungicide categories.', 'Resistant hybrids and good drainage.', 'Mandatory respirator, gloves, and eye protection.'),
  ('Leaf Blast / Brown Spot', 'Rice / Cereals', 'HIGH', 'Fungal foliar spotting producing spindle or oval brown lesions.', 'Excess nitrogen and prolonged dew.', 'Gray-centered diamond lesions on blades.', 'Pseudomonas fluorescens biocontrol; SRI spacing.', 'Check locally approved blast protectant fungicide classes.', 'Balanced NPK and certified seed.', 'Protect aquatic life near paddy fields.'),
  ('Powdery Mildew', 'Vegetables / Grapes', 'MEDIUM', 'Dusty white-gray fungal coating on upper leaf surfaces.', 'Shaded dense canopy and dry days with cool nights.', 'White talcum-like patches and leaf curl.', 'Diluted potassium bicarbonate or neem oil.', 'Wettable sulfur or DMI fungicide categories (never mix with oils).', 'Canopy airflow and morning root watering.', 'Avoid sulfur above 32C.'),
  ('Chlorosis / Nutrient Stress', 'All Crops', 'LOW', 'Yellowing caused by N/Fe/Mg/Zn deficiency or waterlogging.', 'pH lockout or poor soil fertility.', 'Interveinal or uniform leaf yellowing.', 'Vermicompost, green manure, seaweed extract.', 'Confirm deficiency via Soil Health Card before adding targeted inputs.', 'Seasonal soil testing and drainage.', 'Apply foliar feeds in cool hours.'),
  ('Bacterial Leaf Blight / Spot', 'Rice / Tomato / Pepper', 'HIGH', 'Water-soaked dark specks or wavy yellow marginal drying.', 'Rain splash, infected seed, uncleaned tools.', 'Angular dark spots with yellow halos.', 'Sanitation, certified seed, Pseudomonas fluorescens.', 'Standard fungicides do not work; consult KVK for fixed copper stewardship.', 'Avoid working in wet foliage; crop rotation.', 'Wash hands and disinfect tools.');

INSERT INTO market_prices (crop_name, market_name, state, price_per_quintal, min_price, max_price, trend, change_percent, price_date, is_sample_data) VALUES
  ('Rice (Paddy)', 'Thanjavur APMC', 'Tamil Nadu', 2380.00, 2260.00, 2490.00, 'UP', 2.40, CURDATE(), TRUE),
  ('Rice (Paddy)', 'Karnal Mandi', 'Haryana', 2450.00, 2320.00, 2580.00, 'UP', 1.80, CURDATE(), TRUE),
  ('Wheat', 'Ludhiana Mandi', 'Punjab', 2310.00, 2250.00, 2390.00, 'STABLE', 0.40, CURDATE(), TRUE),
  ('Tomato', 'Koyambedu Market', 'Tamil Nadu', 1850.00, 1520.00, 2180.00, 'DOWN', -3.60, CURDATE(), TRUE),
  ('Onion', 'Lasalgaon Mandi', 'Maharashtra', 2640.00, 2400.00, 2890.00, 'UP', 4.90, CURDATE(), TRUE),
  ('Cotton', 'Guntur Market', 'Andhra Pradesh', 7180.00, 6920.00, 7410.00, 'UP', 1.60, CURDATE(), TRUE),
  ('Maize', 'Davangere APMC', 'Karnataka', 2140.00, 2010.00, 2260.00, 'STABLE', 0.20, CURDATE(), TRUE),
  ('Banana', 'Trichy Central Market', 'Tamil Nadu', 1620.00, 1480.00, 1790.00, 'UP', 3.10, CURDATE(), TRUE),
  ('Chickpea', 'Indore Mandi', 'Madhya Pradesh', 5620.00, 5400.00, 5810.00, 'UP', 2.10, CURDATE(), TRUE),
  ('Sugarcane', 'Coimbatore Sugar Zone', 'Tamil Nadu', 340.00, 315.00, 360.00, 'STABLE', 0.00, CURDATE(), TRUE);
