package com.agrimind.config;

import com.agrimind.entity.*;
import com.agrimind.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
    private final AppProperties props;
    private final RoleRepository roleRepo;
    private final UserRepository userRepo;
    private final FarmRepository farmRepo;
    private final CropRepository cropRepo;
    private final CropDiseaseRepository diseaseCatalogRepo;
    private final DiseasePredictionRepository predRepo;
    private final SoilAnalysisRepository soilRepo;
    private final IrrigationRecordRepository irrRepo;
    private final FarmingTaskRepository taskRepo;
    private final NotificationRepository notifRepo;
    private final MarketPriceRepository marketRepo;
    private final PasswordEncoder encoder;

    public DataSeeder(AppProperties props, RoleRepository roleRepo, UserRepository userRepo,
                      FarmRepository farmRepo, CropRepository cropRepo,
                      CropDiseaseRepository diseaseCatalogRepo, DiseasePredictionRepository predRepo,
                      SoilAnalysisRepository soilRepo, IrrigationRecordRepository irrRepo,
                      FarmingTaskRepository taskRepo, NotificationRepository notifRepo,
                      MarketPriceRepository marketRepo, PasswordEncoder encoder) {
        this.props = props;
        this.roleRepo = roleRepo;
        this.userRepo = userRepo;
        this.farmRepo = farmRepo;
        this.cropRepo = cropRepo;
        this.diseaseCatalogRepo = diseaseCatalogRepo;
        this.predRepo = predRepo;
        this.soilRepo = soilRepo;
        this.irrRepo = irrRepo;
        this.taskRepo = taskRepo;
        this.notifRepo = notifRepo;
        this.marketRepo = marketRepo;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!props.getSeed().isEnabled()) return;

        Role farmerRole = ensureRole("FARMER", "Standard farmer managing farms, AI scans, and tasks");
        Role expertRole = ensureRole("EXPERT", "Agricultural expert reviewing crop predictions");
        Role adminRole  = ensureRole("ADMIN", "Platform administrator");

        if (userRepo.count() == 0) {
            User farmer = new User();
            farmer.setRole(farmerRole);
            farmer.setFullName("Arjun Krishnan");
            farmer.setEmail("farmer@agrimind.demo");
            farmer.setPhone("+919876543210");
            farmer.setPasswordHash(encoder.encode("Demo@1234"));
            farmer.setState("Tamil Nadu");
            farmer.setDistrict("Thanjavur");
            farmer.setVillage("Pattukkottai");
            farmer.setPreferredLanguage("en");
            farmer.setFarmingExperienceYears(11);
            farmer.setLandSizeAcres(8.5);
            farmer.setPrimaryCrop("Rice");
            userRepo.save(farmer);

            User expert = new User();
            expert.setRole(expertRole);
            expert.setFullName("Dr. Kavitha Nair");
            expert.setEmail("expert@agrimind.demo");
            expert.setPhone("+919876543211");
            expert.setPasswordHash(encoder.encode("Demo@1234"));
            expert.setState("Tamil Nadu");
            expert.setDistrict("Coimbatore");
            expert.setVillage("TNAU Campus");
            expert.setPreferredLanguage("en");
            expert.setFarmingExperienceYears(15);
            expert.setLandSizeAcres(0.0);
            expert.setPrimaryCrop("Agronomy");
            userRepo.save(expert);

            User admin = new User();
            admin.setRole(adminRole);
            admin.setFullName("AgriMind Admin");
            admin.setEmail("admin@agrimind.demo");
            admin.setPhone("+919876543212");
            admin.setPasswordHash(encoder.encode("Admin@1234"));
            admin.setState("Tamil Nadu");
            admin.setDistrict("Chennai");
            admin.setVillage("Guindy");
            admin.setPreferredLanguage("en");
            admin.setFarmingExperienceYears(5);
            admin.setLandSizeAcres(0.0);
            admin.setPrimaryCrop("Platform Operations");
            userRepo.save(admin);

            Farm f1 = new Farm();
            f1.setUser(farmer); f1.setName("Cauvery Delta North Plot");
            f1.setLocation("Pattukkottai, Thanjavur"); f1.setState("Tamil Nadu"); f1.setDistrict("Thanjavur");
            f1.setAreaAcres(5.0); f1.setSoilType("Clay Loam"); f1.setIrrigationMethod("Alternate Wetting & Drying");
            f1.setLatitude(10.427); f1.setLongitude(79.318);
            farmRepo.save(f1);

            Farm f2 = new Farm();
            f2.setUser(farmer); f2.setName("Green Valley Drip Block");
            f2.setLocation("Orathanadu, Thanjavur"); f2.setState("Tamil Nadu"); f2.setDistrict("Thanjavur");
            f2.setAreaAcres(3.5); f2.setSoilType("Red Sandy Loam"); f2.setIrrigationMethod("Drip Irrigation");
            f2.setLatitude(10.627); f2.setLongitude(79.254);
            farmRepo.save(f2);

            Crop c1 = new Crop();
            c1.setFarm(f1); c1.setCropName("Rice"); c1.setVariety("BPT 5204");
            c1.setSowingDate(LocalDate.now().minusDays(48)); c1.setExpectedHarvestDate(LocalDate.now().plusDays(72));
            c1.setStatus("GROWING"); c1.setAreaAcres(5.0); c1.setHealthScore(91.0);
            c1.setNotes("Demo crop record: uniform tillering stage.");
            cropRepo.save(c1);

            Crop c2 = new Crop();
            c2.setFarm(f2); c2.setCropName("Tomato"); c2.setVariety("Arka Rakshak");
            c2.setSowingDate(LocalDate.now().minusDays(34)); c2.setExpectedHarvestDate(LocalDate.now().plusDays(56));
            c2.setStatus("FLOWERING"); c2.setAreaAcres(2.0); c2.setHealthScore(78.0);
            c2.setNotes("Demo crop record: watch lower leaves for early blight after dew.");
            cropRepo.save(c2);

            Crop c3 = new Crop();
            c3.setFarm(f2); c3.setCropName("Banana"); c3.setVariety("Grand Naine");
            c3.setSowingDate(LocalDate.now().minusDays(140)); c3.setExpectedHarvestDate(LocalDate.now().plusDays(165));
            c3.setStatus("VEGETATIVE"); c3.setAreaAcres(1.5); c3.setHealthScore(86.0);
            c3.setNotes("Demo crop record: drip fertigation active.");
            cropRepo.save(c3);

            SoilAnalysis s1 = new SoilAnalysis();
            s1.setUser(farmer); s1.setFarm(f1); s1.setCropTarget("Rice"); s1.setSoilType("Clay Loam");
            s1.setPh(6.4); s1.setNitrogen(82.0); s1.setPhosphorus(44.0); s1.setPotassium(41.0);
            s1.setMoisturePercent(58.0); s1.setOrganicCarbon(0.74); s1.setHealthScore(92.0);
            s1.setDeficiencies("None (Demo sample)"); s1.setRecommendations("Maintain organic matter with green manure between cycles.");
            soilRepo.save(s1);

            SoilAnalysis s2 = new SoilAnalysis();
            s2.setUser(farmer); s2.setFarm(f2); s2.setCropTarget("Tomato"); s2.setSoilType("Red Sandy Loam");
            s2.setPh(5.6); s2.setNitrogen(54.0); s2.setPhosphorus(36.0); s2.setPotassium(48.0);
            s2.setMoisturePercent(41.0); s2.setOrganicCarbon(0.45); s2.setHealthScore(71.0);
            s2.setDeficiencies("Nitrogen (N), Organic Carbon, Low pH");
            s2.setRecommendations("Demo sample: add compost/FYM and verify lime requirement via soil lab.");
            soilRepo.save(s2);

            DiseasePrediction p1 = new DiseasePrediction();
            p1.setUser(farmer); p1.setFarm(f1); p1.setCropType("Rice");
            p1.setPredictedDisease("Healthy Leaf"); p1.setConfidenceScore(88.4);
            p1.setHealthStatus("Healthy"); p1.setSeverity("NONE"); p1.setLeafHealthScore(91.5);
            p1.setModelType("sample-seed"); p1.setIsDemoModel(true);
            p1.setDescription("Sample demo record: uniform green leaf blade with negligible spotting.");
            p1.setRecommendedTreatment("Continue routine weekly scouting.");
            p1.setOrganicOptions("Maintain balanced organic matter.");
            p1.setChemicalInfo("No chemical input needed.");
            p1.setPreventiveMeasures("Keep proper spacing for airflow.");
            predRepo.save(p1);

            DiseasePrediction p2 = new DiseasePrediction();
            p2.setUser(farmer); p2.setFarm(f2); p2.setCropType("Tomato");
            p2.setPredictedDisease("Early Blight"); p2.setConfidenceScore(76.2);
            p2.setHealthStatus("Diseased - Moderate Risk"); p2.setSeverity("MEDIUM"); p2.setLeafHealthScore(68.0);
            p2.setModelType("sample-seed"); p2.setIsDemoModel(true);
            p2.setDescription("Sample demo record: brown concentric spots detected on lower leaf margins.");
            p2.setRecommendedTreatment("Prune infected lower leaves and consult local KVK.");
            p2.setOrganicOptions("Neem oil spray and Trichoderma viride preventive care.");
            p2.setChemicalInfo("Rotate registered multi-site protectant fungicide categories per label.");
            p2.setPreventiveMeasures("Use drip irrigation and mulch to stop soil splash.");
            predRepo.save(p2);

            IrrigationRecord ir1 = new IrrigationRecord();
            ir1.setUser(farmer); ir1.setFarm(f2); ir1.setCropName("Tomato"); ir1.setIrrigationMethod("Drip");
            ir1.setSoilMoisturePercent(38.0); ir1.setWaterLiters(2400.0); ir1.setDurationMinutes(45);
            ir1.setStatus("SCHEDULED"); ir1.setScheduledDate(LocalDate.now()); ir1.setIsSimulatedSensor(true);
            ir1.setNotes("Simulated moisture sensor triggered early morning drip window.");
            irrRepo.save(ir1);

            IrrigationRecord ir2 = new IrrigationRecord();
            ir2.setUser(farmer); ir2.setFarm(f1); ir2.setCropName("Rice"); ir2.setIrrigationMethod("AWD");
            ir2.setSoilMoisturePercent(64.0); ir2.setWaterLiters(8200.0); ir2.setDurationMinutes(90);
            ir2.setStatus("COMPLETED"); ir2.setScheduledDate(LocalDate.now().minusDays(2)); ir2.setIsSimulatedSensor(true);
            ir2.setNotes("Completed cycle (demo record).");
            irrRepo.save(ir2);

            FarmingTask t1 = new FarmingTask();
            t1.setUser(farmer); t1.setFarm(f2); t1.setTitle("Inspect lower tomato leaves for blight halos");
            t1.setCategory("SCOUTING"); t1.setDueDate(LocalDate.now().plusDays(1)); t1.setPriority("HIGH"); t1.setStatus("PENDING");
            t1.setNotes("Focus on shaded inner rows after morning dew.");
            taskRepo.save(t1);

            FarmingTask t2 = new FarmingTask();
            t2.setUser(farmer); t2.setFarm(f1); t2.setTitle("Top-dress vermicompost & neem cake in Rice plot");
            t2.setCategory("FERTILIZER"); t2.setDueDate(LocalDate.now().plusDays(4)); t2.setPriority("MEDIUM"); t2.setStatus("PENDING");
            taskRepo.save(t2);

            FarmingTask t3 = new FarmingTask();
            t3.setUser(farmer); t3.setFarm(f2); t3.setTitle("Flush drip emitter lateral lines");
            t3.setCategory("IRRIGATION"); t3.setDueDate(LocalDate.now().plusDays(6)); t3.setPriority("LOW"); t3.setStatus("PENDING");
            taskRepo.save(t3);

            Notification n1 = new Notification();
            n1.setUser(farmer); n1.setTitle("Sample Disease Alert: Tomato Early Blight");
            n1.setMessage("Demo data: A recent sample scan flagged moderate Early Blight risk in Green Valley Drip Block. Prune lower leaves and scout surrounding rows.");
            n1.setCategory("DISEASE"); n1.setSeverity("WARNING");
            notifRepo.save(n1);

            Notification n2 = new Notification();
            n2.setUser(farmer); n2.setTitle("Smart Irrigation Reminder (Simulated Sensor)");
            n2.setMessage("Simulated moisture reading dropped to 38% for Tomato block. Early morning drip window scheduled.");
            n2.setCategory("IRRIGATION"); n2.setSeverity("INFO");
            notifRepo.save(n2);

            Notification n3 = new Notification();
            n3.setUser(farmer); n3.setTitle("Soil Health Tip: Check pH in Red Loam Plot");
            n3.setMessage("Latest demo soil record shows pH 5.6 and low organic carbon (0.45%). Consider compost incorporation before next cycle.");
            n3.setCategory("SOIL"); n3.setSeverity("INFO");
            notifRepo.save(n3);
        }

        if (diseaseCatalogRepo.count() == 0) {
            seedDisease("Healthy Leaf", "All Crops", "NONE", "Uniform healthy chlorophyll with intact leaf margins.");
            seedDisease("Early Blight", "Tomato / Potato", "MEDIUM", "Alternaria fungal target-ring brown lesions with yellow halos.");
            seedDisease("Late Blight", "Potato / Tomato", "HIGH", "Phytophthora water-mold patches expanding rapidly in cool wet weather.");
            seedDisease("Leaf Blast / Brown Spot", "Rice / Cereals", "HIGH", "Spindle or oval brown lesions common in humid paddy canopies.");
            seedDisease("Powdery Mildew", "Vegetables / Grapes", "MEDIUM", "Dusty white-gray fungal coating on upper leaf surfaces.");
            seedDisease("Chlorosis / Nutrient Stress", "All Crops", "LOW", "Yellowing linked to N/Fe/Mg deficiency, pH lockout, or waterlogging.");
            seedDisease("Bacterial Leaf Blight / Spot", "Rice / Tomato", "HIGH", "Angular water-soaked specks or wavy marginal necrosis.");
        }

        if (marketRepo.count() == 0) {
            LocalDate today = LocalDate.now();
            List<Object[]> rows = List.of(
                new Object[]{"Rice (Paddy)", "Thanjavur APMC", "Tamil Nadu", 2380.0, 2260.0, 2490.0, "UP", 2.4},
                new Object[]{"Rice (Paddy)", "Karnal Mandi", "Haryana", 2450.0, 2320.0, 2580.0, "UP", 1.8},
                new Object[]{"Wheat", "Ludhiana Mandi", "Punjab", 2310.0, 2250.0, 2390.0, "STABLE", 0.4},
                new Object[]{"Tomato", "Koyambedu Market", "Tamil Nadu", 1850.0, 1520.0, 2180.0, "DOWN", -3.6},
                new Object[]{"Onion", "Lasalgaon Mandi", "Maharashtra", 2640.0, 2400.0, 2890.0, "UP", 4.9},
                new Object[]{"Cotton", "Guntur Market", "Andhra Pradesh", 7180.0, 6920.0, 7410.0, "UP", 1.6},
                new Object[]{"Maize", "Davangere APMC", "Karnataka", 2140.0, 2010.0, 2260.0, "STABLE", 0.2},
                new Object[]{"Banana", "Trichy Central Market", "Tamil Nadu", 1620.0, 1480.0, 1790.0, "UP", 3.1},
                new Object[]{"Chickpea", "Indore Mandi", "Madhya Pradesh", 5620.0, 5400.0, 5810.0, "UP", 2.1},
                new Object[]{"Sugarcane", "Coimbatore Sugar Zone", "Tamil Nadu", 340.0, 315.0, 360.0, "STABLE", 0.0}
            );
            for (Object[] r : rows) {
                MarketPrice mp = new MarketPrice();
                mp.setCropName((String) r[0]); mp.setMarketName((String) r[1]); mp.setState((String) r[2]);
                mp.setPricePerQuintal((Double) r[3]); mp.setMinPrice((Double) r[4]); mp.setMaxPrice((Double) r[5]);
                mp.setTrend((String) r[6]); mp.setChangePercent((Double) r[7]);
                mp.setPriceDate(today); mp.setIsSampleData(true);
                marketRepo.save(mp);
            }
        }
    }

    private Role ensureRole(String name, String desc) {
        return roleRepo.findByName(name).orElseGet(() -> roleRepo.save(new Role(name, desc)));
    }

    private void seedDisease(String name, String cat, String sev, String desc) {
        CropDisease d = new CropDisease();
        d.setDiseaseName(name); d.setCropCategory(cat); d.setSeverity(sev); d.setDescription(desc);
        diseaseCatalogRepo.save(d);
    }
}
