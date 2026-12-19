package com.agrimind.controller;

import com.agrimind.entity.MarketPrice;
import com.agrimind.repository.MarketPriceRepository;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/market")
public class MarketController {
    private final MarketPriceRepository repo;

    public MarketController(MarketPriceRepository repo) {
        this.repo = repo;
    }

    @GetMapping("/prices")
    public Map<String, Object> prices(@RequestParam(value = "crop", required = false) String crop) {
        List<MarketPrice> list = (crop != null && !crop.isBlank())
                ? repo.findByCropNameContainingIgnoreCase(crop.trim())
                : repo.findAllByOrderByCropNameAscMarketNameAsc();
        return Map.of(
                "isSampleData", true,
                "dataSourceNotice", "Sample indicative mandi reference prices for demonstration (connect Agmarknet / e-NAM API for live daily auctions).",
                "items", list
        );
    }
}
