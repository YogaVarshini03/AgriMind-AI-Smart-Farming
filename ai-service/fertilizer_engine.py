"""Agronomic soil analysis & safe fertilizer guidance engine.

Follows evidence-based nutrient sufficiency bands without fabricating exact
chemical dosage rates (farmers should calibrate exact quantities from a
certified Soil Health Card / KVK recommendation).
"""

CROP_NUTRIENT_TARGETS = {
    "Rice":     {"N": (75, 110), "P": (35, 60), "K": (35, 55), "pH": (5.5, 6.8)},
    "Wheat":    {"N": (85, 125), "P": (40, 65), "K": (30, 50), "pH": (6.0, 7.5)},
    "Maize":    {"N": (75, 120), "P": (40, 65), "K": (25, 45), "pH": (5.8, 7.2)},
    "Tomato":   {"N": (70, 110), "P": (45, 75), "K": (55, 85), "pH": (6.0, 6.8)},
    "Potato":   {"N": (80, 120), "P": (50, 80), "K": (60, 95), "pH": (5.2, 6.5)},
    "Cotton":   {"N": (80, 130), "P": (35, 55), "K": (25, 45), "pH": (6.0, 7.8)},
    "Sugarcane":{"N": (110, 160),"P": (45, 70), "K": (50, 85), "pH": (6.0, 7.5)},
    "Banana":   {"N": (95, 140), "P": (50, 80), "K": (65, 100),"pH": (6.0, 7.2)},
    "Groundnut":{"N": (20, 40),  "P": (35, 55), "K": (30, 50), "pH": (6.0, 7.0)},
    "Chickpea": {"N": (20, 40),  "P": (45, 70), "K": (35, 60), "pH": (6.2, 7.8)},
    "General":  {"N": (60, 100), "P": (35, 60), "K": (35, 60), "pH": (6.0, 7.2)},
}


def analyze_soil_and_fertilizer(
    crop: str,
    nitrogen: float,
    phosphorus: float,
    potassium: float,
    ph: float,
    moisture: float = 45.0,
    organic_carbon: float = 0.65,
) -> dict:
    target = CROP_NUTRIENT_TARGETS.get(crop, CROP_NUTRIENT_TARGETS["General"])

    def status(val, band):
        low, high = band
        if val < low * 0.7:
            return "DEFICIENT"
        if val < low:
            return "LOW"
        if val > high * 1.2:
            return "EXCESS"
        return "OPTIMAL"

    n_status = status(nitrogen, target["N"])
    p_status = status(phosphorus, target["P"])
    k_status = status(potassium, target["K"])
    ph_low, ph_high = target["pH"]
    ph_status = "ACIDIC" if ph < ph_low else ("ALKALINE" if ph > ph_high else "OPTIMAL")
    oc_status = "LOW" if organic_carbon < 0.5 else ("OPTIMAL" if organic_carbon <= 1.2 else "HIGH")

    # Compute Soil Health Score (0-100)
    score = 100
    for st in (n_status, p_status, k_status):
        if st == "DEFICIENT":
            score -= 18
        elif st == "LOW":
            score -= 10
        elif st == "EXCESS":
            score -= 7
    if ph_status != "OPTIMAL":
        score -= min(18, int(abs(ph - (ph_low + ph_high) / 2.0) * 10))
    if oc_status == "LOW":
        score -= 10
    if moisture < 20 or moisture > 80:
        score -= 8
    soil_score = max(15, min(100, score))

    deficiencies = []
    categories = []
    organic_alts = []
    timings = []

    if n_status in ("DEFICIENT", "LOW"):
        deficiencies.append("Nitrogen (N)")
        categories.append("Nitrogenous Fertilizer Category (e.g., Urea / Ammonium Sulphate / Neem-Coated Urea)")
        organic_alts.append("Farmyard manure (FYM), vermicompost, neem cake, or green leaf manure (Sesbania/Azolla).")
        timings.append("Split Nitrogen application into basal, active vegetative/tillering, and flowering stages to minimize leaching.")
    if p_status in ("DEFICIENT", "LOW"):
        deficiencies.append("Phosphorus (P)")
        categories.append("Phosphatic Fertilizer Category (e.g., Single Super Phosphate / DAP class)")
        organic_alts.append("Rock phosphate blended with compost, bone meal, or Phosphate Solubilizing Bacteria (PSB).")
        timings.append("Apply Phosphorus as a basal dose near the root zone prior to sowing or transplanting.")
    if k_status in ("DEFICIENT", "LOW"):
        deficiencies.append("Potassium (K)")
        categories.append("Potassic Fertilizer Category (e.g., Muriate of Potash / Sulphate of Potash class)")
        organic_alts.append("Wood ash (sparingly), banana pseudostem compost, or potassium-mobilizing biofertilizers.")
        timings.append("Apply Potassium basally with a light split during reproductive/fruiting stage for crops like tomato, banana, and potato.")
    if ph_status == "ACIDIC":
        deficiencies.append("pH Correction (Soil too Acidic)")
        categories.append("Soil Amendment Category: Agricultural Lime / Dolomite")
        organic_alts.append("Apply lime alongside well-rotted compost to gradually raise pH and improve nutrient availability.")
        timings.append("Incorporate soil amendments 2–3 weeks before sowing during land preparation.")
    elif ph_status == "ALKALINE":
        deficiencies.append("pH Correction (Soil too Alkaline)")
        categories.append("Soil Amendment Category: Agricultural Gypsum / Elemental Sulphur (for high pH)")
        organic_alts.append("Heavy organic compost/green manure incorporation helps buffer alkaline soil pH naturally.")
        timings.append("Incorporate well before planting and confirm exact lime/gypsum requirement via soil testing lab.")

    if not deficiencies:
        categories.append("Balanced Maintenance Category — Soil nutrients fall within optimal reference ranges.")
        organic_alts.append("Continue adding vermicompost or compost between seasons to maintain microbial life.")
        timings.append("Follow standard maintenance timing for your crop stage without over-applying synthetic salts.")

    return {
        "crop": crop,
        "soilHealthScore": soil_score,
        "status": {
            "nitrogen": n_status,
            "phosphorus": p_status,
            "potassium": k_status,
            "ph": ph_status,
            "organicCarbon": oc_status,
        },
        "deficiencies": deficiencies,
        "recommendedCategories": categories,
        "applicationTiming": timings,
        "organicAlternatives": organic_alts,
        "safetyPrecautions": [
            "Do not apply exact chemical dosages without verifying against your local Soil Health Card or KVK agronomist.",
            "Avoid broadcasting fertilizers directly onto wet foliage or right before heavy rain runoff.",
            "Store fertilizers in a cool, dry place away from children, livestock, and drinking water sources.",
            "Wear gloves and a dust mask during handling and wash hands immediately afterward."
        ],
        "disclaimer": "Recommendations provide fertilizer categories and general agronomic timing based on reference sufficiency bands — not exact chemical dosage prescriptions."
    }
