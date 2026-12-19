"""Botanical & agronomic knowledge base for AgriMind disease and crop intelligence.

Note: Descriptions, organic approaches, and general chemical category guidance
are compiled from public agricultural extension references (ICAR / FAO / TNAU).
Exact chemical dosages are intentionally omitted so farmers verify label rates
with a licensed agronomist or Krishi Vigyan Kendra (KVK).
"""

DISEASE_KB = {
    "Healthy Leaf": {
        "health_status": "Healthy",
        "severity": "NONE",
        "description": "The submitted leaf exhibits uniform chlorophyll coloration, intact lamina margins, and minimal necrotic or chlorotic spotting.",
        "causes": ["Balanced soil nutrition", "Adequate irrigation scheduling", "Good airflow and low pathogen load"],
        "symptoms": ["Rich green coloration across leaf surface", "No concentric lesions, powdery patches, or edge scorching"],
        "recommended_treatment": "No disease treatment required. Continue regular scouting and preventive field hygiene.",
        "preventive_measures": [
            "Scout crops weekly, especially undersides of lower leaves.",
            "Maintain recommended spacing for canopy airflow.",
            "Avoid overhead irrigation late in the evening.",
            "Keep field bunds clear of volunteer host weeds."
        ],
        "organic_options": [
            "Periodic foliar spray of diluted neem cake extract or panchagavya as a general vigor tonic.",
            "Apply well-decomposed farmyard manure or vermicompost to sustain soil microbiome."
        ],
        "chemical_info": "No chemical fungicide or bactericide is needed for healthy foliage. Avoid prophylactic chemical spraying to protect beneficial insects and reduce resistance.",
        "safety_precautions": [
            "Follow Integrated Pest Management (IPM) — spray only when economic threshold levels are reached.",
            "Maintain a field observation log."
        ]
    },
    "Early Blight": {
        "health_status": "Diseased - Moderate Risk",
        "severity": "MEDIUM",
        "description": "A common fungal foliar disease (typically Alternaria solani) characterized by dark brown concentric target-ring lesions surrounded by yellow halos, starting on older lower leaves.",
        "causes": ["Alternaria fungal spores surviving in crop debris", "Warm humid weather (24–29°C) with morning dew", "Nitrogen deficiency or stressed mature foliage"],
        "symptoms": ["Brown-to-black circular spots with target-like concentric rings", "Yellow chlorotic halo around lesions", "Premature yellowing and drop of lower leaves"],
        "recommended_treatment": "Remove heavily infected lower leaves carefully, improve canopy ventilation, and consult your local KVK for approved protectant fungicide scheduling if spread exceeds 10% of foliage.",
        "preventive_measures": [
            "Practice 2–3 year crop rotation away from solanaceous crops (tomato, potato, brinjal).",
            "Use drip irrigation instead of overhead sprinklers to keep foliage dry.",
            "Mulch soil to prevent rain-splash of spores onto lower leaves.",
            "Use certified, disease-tolerant seed varieties."
        ],
        "organic_options": [
            "Prune and destroy infected leaves away from the field (do not compost diseased foliage).",
            "Apply Trichoderma viride or Bacillus subtilis biocontrol formulations as preventive soil/foliar support.",
            "Cold-pressed neem oil emulsion spray during cooler evening hours."
        ],
        "chemical_info": "Extension programs commonly rotate multi-site protectant fungicide categories (such as mancozeb or chlorothalonil classes) or strobilurin/azoxystrobin classes when disease pressure escalates. Follow only locally registered product labels and consult an agronomist for crop-specific intervals.",
        "safety_precautions": [
            "Wear nitrile gloves, mask, eye protection, and full-sleeve clothing when handling any crop protection input.",
            "Observe the pre-harvest interval (PHI) printed on the product label.",
            "Never mix incompatible formulations or spray against the wind."
        ]
    },
    "Late Blight": {
        "health_status": "Diseased - High Risk",
        "severity": "HIGH",
        "description": "An aggressive water-mold disease (Phytophthora infestans) capable of rapidly collapsing foliage during cool, wet, overcast conditions.",
        "causes": ["Phytophthora infestans oomycete spores spread by wind and rain", "Prolonged leaf wetness (>12 hours) at 15–22°C", "High humidity (>85%) and dense canopies"],
        "symptoms": ["Irregular dark water-soaked patches near leaf tips and margins", "Rapid browning/blackening turning crisp when dry", "Pale white downy growth on leaf undersides in humid mornings"],
        "recommended_treatment": "Isolate and remove severely blighted plants immediately to slow spread. Seek urgent local extension / KVK verification because late blight spreads rapidly across neighboring plots.",
        "preventive_measures": [
            "Plant resistant hybrids suited to your region.",
            "Ensure wide row spacing and good field drainage.",
            "Monitor humidity forecasts closely for blight-favorable weather alerts.",
            "Destroy cull piles and volunteer tubers/plants promptly."
        ],
        "organic_options": [
            "Remove infected foliage immediately and seal in bags for safe disposal.",
            "Preventive copper-based organic protectants permitted under organic certification standards.",
            "Bacillus subtilis or Pseudomonas fluorescens preventive sprays before wet spells."
        ],
        "chemical_info": "In severe outbreaks, agricultural extension guidelines reference copper protectant categories or targeted anti-oomycete systemic fungicide categories (rotated to avoid resistance). Exact product selection and dose must follow official KVK/label recommendations.",
        "safety_precautions": [
            "Mandatory PPE (respirator/mask, goggles, gloves, boots) during mixing and application.",
            "Keep children, livestock, and bees away from treated areas during re-entry interval.",
            "Avoid spraying near ponds, canals, or drinking water sources."
        ]
    },
    "Leaf Blast / Brown Spot": {
        "health_status": "Diseased - Moderate to High Risk",
        "severity": "HIGH",
        "description": "Fungal foliar spotting commonly seen in paddy, maize, and cereals (Magnaporthe oryzae / Bipolaris oryzae), producing spindle-shaped or oval brown lesions with pale centers.",
        "causes": ["High relative humidity and prolonged dew", "Excess nitrogen fertilization causing lush soft tissue", "Potassium or silicon deficiency in paddy soils"],
        "symptoms": ["Diamond/spindle or oval brown-gray lesions on leaf blades", "Dark reddish-brown lesion margins", "Reduced photosynthetic area and tip scorching"],
        "recommended_treatment": "Pause excess top-dress nitrogen immediately, maintain proper water level (avoid drought stress in upland fields), and verify lesion pattern with a field agronomist.",
        "preventive_measures": [
            "Split nitrogen application and avoid over-fertilization.",
            "Maintain adequate potassium and soil organic matter.",
            "Use clean, treated seeds from certified sources.",
            "Manage field bund weeds that harbor spores."
        ],
        "organic_options": [
            "Seed treatment and foliar bio-priming with Pseudomonas fluorescens.",
            "Balanced application of neem cake and potassium-rich organic amendments (wood ash/compost).",
            "Maintain proper plant spacing (SRI method in paddy reduces micro-humidity)."
        ],
        "chemical_info": "Registered rice/cereal fungicide categories (such as tricyclazole-class blast protectants or strobilurin/triazole blends) are referenced in official IPM advisories when leaf blast exceeds threshold severity. Confirm legality and label rate locally.",
        "safety_precautions": [
            "Check pre-harvest waiting periods especially near grain filling.",
            "Use calibrated nozzles to prevent runoff into paddy aquatic fauna.",
            "Triple-rinse empty containers and dispose per local agricultural waste rules."
        ]
    },
    "Powdery Mildew": {
        "health_status": "Diseased - Moderate Risk",
        "severity": "MEDIUM",
        "description": "Superficial fungal infection forming dusty white-to-gray talcum-like coating on upper leaf surfaces, buds, and stems, restricting light absorption.",
        "causes": ["Dry warm days paired with cool humid nights", "Shaded, overcrowded crop canopies", "High nitrogen promoting tender shoots"],
        "symptoms": ["White/gray powdery patches on leaves", "Leaf curling, distortion, and yellowing beneath mildew", "Stunted shoot growth in heavy infections"],
        "recommended_treatment": "Improve sunlight penetration and airflow through selective pruning. Apply sulfur-free organic sprays first on sensitive crops or consult your extension advisor.",
        "preventive_measures": [
            "Avoid excessive crowding and train climbing crops vertically.",
            "Water at the root zone in morning hours.",
            "Select powdery-mildew-tolerant varieties."
        ],
        "organic_options": [
            "Diluted potassium bicarbonate or baking-soda-soap spot test (avoid harsh midday sun).",
            "Cold-pressed neem oil or horticultural mineral oil applied in late afternoon.",
            "Wettable sulfur permitted in many organic programs (avoid applying above 32°C or near oil sprays)."
        ],
        "chemical_info": "Agricultural advisories reference wettable sulfur or demethylation-inhibitor (DMI/triazole) fungicide categories rotated with strobilurin categories to prevent resistance. Verify label compatibility with your crop.",
        "safety_precautions": [
            "Do not apply sulfur within 2–3 weeks of oil-based sprays to avoid leaf burn.",
            "Protect eyes and respiratory tract from fine dust/mist during application."
        ]
    },
    "Chlorosis / Nutrient Stress": {
        "health_status": "Stressed - Nutritional / Abiotic",
        "severity": "LOW",
        "description": "Widespread yellowing of leaf tissue without prominent fungal fruiting bodies, frequently linked to nitrogen, iron, magnesium, or zinc deficiency, or waterlogging.",
        "causes": ["Low available Nitrogen, Iron, Magnesium, or Zinc", "Soil pH imbalance locking out micronutrients (high pH causes iron chlorosis)", "Waterlogged roots or root-zone compaction"],
        "symptoms": ["Uniform yellowing on older leaves (Nitrogen deficiency)", "Interveinal yellowing with green veins (Iron / Magnesium deficiency)", "Reduced vigor and pale canopy color"],
        "recommended_treatment": "Conduct a soil pH and NPK test before adding inputs. Correct drainage if soil is waterlogged and apply targeted organic/micronutrient amendments matched to the actual soil test.",
        "preventive_measures": [
            "Test soil health once every cropping season.",
            "Maintain optimal soil pH (typically 6.0–7.0 for most food crops).",
            "Incorporate organic compost and green manure to buffer pH and improve root aeration."
        ],
        "organic_options": [
            "Vermicompost or well-rotted FYM soil incorporation.",
            "Seaweed extract foliar spray for mild micronutrient support.",
            "Green leaf manuring (e.g., Sesbania/Gliricidia) to build organic nitrogen."
        ],
        "chemical_info": "Avoid blind urea dumping. Use balanced NPK or chelated micronutrient (Fe/Zn/Mg) categories only after confirming deficiency via Soil Health Card / soil lab testing.",
        "safety_precautions": [
            "Apply foliar micronutrients during cool morning/evening hours to prevent leaf scorch.",
            "Store fertilizers dry and away from seeds and foodstuffs."
        ]
    },
    "Bacterial Leaf Blight / Spot": {
        "health_status": "Diseased - Moderate to High Risk",
        "severity": "HIGH",
        "description": "Water-soaked dark spots or wavy marginal yellow-to-straw drying caused by bacterial pathogens (e.g., Xanthomonas spp.), spreading swiftly via splashing water and contaminated tools.",
        "causes": ["Infected seeds or crop residue", "Heavy rain splash, hail injury, or overhead irrigation", "Handling wet foliage with uncleaned tools"],
        "symptoms": ["Small dark water-soaked specks expanding into angular spots", "Yellow halos and wavy dry marginal necrosis", "Oozing droplets in extreme morning humidity (severe cases)"],
        "recommended_treatment": "Stop working in wet fields to prevent mechanical spread. Remove heavily infected plant parts, improve drainage, and consult your local KVK for bactericide/copper stewardship.",
        "preventive_measures": [
            "Always sow certified pathogen-free seed.",
            "Sanitize pruning shears between rows with diluted disinfectant.",
            "Avoid flood-to-flood water transfer from infected plots.",
            "Rotate crops with non-host legumes or cereals."
        ],
        "organic_options": [
            "Preventive copper-hydroxide/bordeaux-style protectants where organically certified.",
            "Biocontrol seed treatment with Pseudomonas fluorescens.",
            "Strict sanitation and solarization of nursery beds prior to sowing."
        ],
        "chemical_info": "Standard fungicides are ineffective against bacteria. Extension protocols primarily use fixed copper protectant categories and, only where legally approved for specific crops, permitted bio-bactericides. Confirm regulations locally.",
        "safety_precautions": [
            "Excess copper use accumulates in soil — rotate with non-copper cultural controls.",
            "Wear protective gloves and wash hands thoroughly after handling infected plants."
        ]
    }
}

CROP_PROFILES = {
    "Rice": {"water_req": "High (1,200–1,800 mm)", "growing_days": "110–150 days", "season": "Kharif", "soil_type": "Clayey / Loamy", "tip": "Maintain shallow flooding during active tillering; alternate wetting and drying saves ~20–30% water."},
    "Maize": {"water_req": "Moderate (500–800 mm)", "growing_days": "90–120 days", "season": "Kharif / Rabi", "soil_type": "Well-drained Loamy", "tip": "Critical irrigation stages are knee-high, tasseling, and grain filling."},
    "Chickpea": {"water_req": "Low (300–450 mm)", "growing_days": "95–120 days", "season": "Rabi", "soil_type": "Sandy Loam / Black", "tip": "Avoid over-irrigation; chickpea fixes atmospheric nitrogen and dislikes waterlogging."},
    "Kidneybeans": {"water_req": "Moderate (450–650 mm)", "growing_days": "85–110 days", "season": "Rabi / Kharif", "soil_type": "Loamy", "tip": "Ensure good drainage and avoid soil pH below 5.5."},
    "Pigeonpeas": {"water_req": "Low–Moderate (400–700 mm)", "growing_days": "150–180 days", "season": "Kharif", "soil_type": "Red / Black Loamy", "tip": "Deep-rooted drought-tolerant legume ideal for intercropping."},
    "Mothbeans": {"water_req": "Very Low (250–400 mm)", "growing_days": "75–90 days", "season": "Kharif", "soil_type": "Sandy / Arid", "tip": "Excellent arid-zone legume for soil conservation and nitrogen enrichment."},
    "Mungbean": {"water_req": "Low (300–450 mm)", "growing_days": "60–75 days", "season": "Zaid / Kharif", "soil_type": "Loamy / Sandy Loam", "tip": "Short-duration crop ideal for crop rotation between wheat and rice."},
    "Blackgram": {"water_req": "Low–Moderate (350–500 mm)", "growing_days": "70–90 days", "season": "Kharif / Rabi", "soil_type": "Black / Loamy", "tip": "Rhizobium seed inoculation boosts nodulation naturally."},
    "Lentil": {"water_req": "Low (300–400 mm)", "growing_days": "100–125 days", "season": "Rabi", "soil_type": "Clay Loam", "tip": "Thrives in residual soil moisture after Kharif paddy."},
    "Pomegranate": {"water_req": "Low–Moderate (500–750 mm)", "growing_days": "Perennial (150–180 d fruit)", "season": "All-season", "soil_type": "Deep Loamy / Gravelly", "tip": "Drip irrigation and regulated stress help uniform flowering."},
    "Banana": {"water_req": "High (1,500–2,200 mm)", "growing_days": "300–365 days", "season": "All-season", "soil_type": "Rich Loamy / Alluvial", "tip": "Windbreaks and mulching dramatically reduce moisture loss and lodging."},
    "Mango": {"water_req": "Moderate (750–1,200 mm)", "growing_days": "Perennial (90–120 d fruit)", "season": "Summer harvest", "soil_type": "Alluvial / Red Loamy", "tip": "Withhold irrigation before flowering to encourage panicle emergence."},
    "Grapes": {"water_req": "Moderate (500–800 mm)", "growing_days": "Perennial (120–150 d fruit)", "season": "Rabi / Summer", "soil_type": "Well-drained Sandy Loam", "tip": "Good canopy trellising minimizes fungal mildew risk."},
    "Watermelon": {"water_req": "Moderate (400–600 mm)", "growing_days": "80–95 days", "season": "Zaid (Summer)", "soil_type": "Sandy Loam", "tip": "Reduce watering as fruit matures to enhance sweetness and reduce cracking."},
    "Muskmelon": {"water_req": "Moderate (400–550 mm)", "growing_days": "75–90 days", "season": "Zaid (Summer)", "soil_type": "Sandy Loam", "tip": "Use plastic or straw mulch to keep fruit dry and control weeds."},
    "Apple": {"water_req": "Moderate (800–1,200 mm)", "growing_days": "Perennial (temperate)", "season": "Temperate", "soil_type": "Loamy / Silt Loam", "tip": "Requires sufficient winter chilling hours and well-drained hillside soil."},
    "Orange": {"water_req": "Moderate (850–1,200 mm)", "growing_days": "Perennial", "season": "Rabi / Winter", "soil_type": "Medium Loamy", "tip": "Avoid collar waterlogging to prevent Phytophthora root rot."},
    "Papaya": {"water_req": "Moderate–High (1,000–1,500 mm)", "growing_days": "270–330 days", "season": "All-season", "soil_type": "Well-drained Loamy", "tip": "Extremely sensitive to waterlogging; raised beds are strongly recommended."},
    "Coconut": {"water_req": "High (1,200–2,000 mm)", "growing_days": "Perennial", "season": "All-season", "soil_type": "Coastal Sandy / Red Loam", "tip": "Basin mulching with coconut husks retains monsoon moisture."},
    "Cotton": {"water_req": "Moderate (600–900 mm)", "growing_days": "150–180 days", "season": "Kharif", "soil_type": "Black Cotton (Regur)", "tip": "Monitor bollworm pheromone traps weekly and avoid late excess nitrogen."},
    "Jute": {"water_req": "High (1,200–1,800 mm)", "growing_days": "120–140 days", "season": "Kharif", "soil_type": "Alluvial", "tip": "Retting water quality determines fiber luster and market grade."},
    "Coffee": {"water_req": "High (1,500–2,200 mm)", "growing_days": "Perennial (Shade-grown)", "season": "Monsoon / Winter", "soil_type": "Acidic Forest Loam", "tip": "Maintain 35–45% filtered shade canopy and soil pH 6.0–6.5."}
}
