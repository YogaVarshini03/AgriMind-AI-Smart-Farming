package com.agrimind.repository;

import com.agrimind.entity.MarketPrice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MarketPriceRepository extends JpaRepository<MarketPrice, Long> {
    List<MarketPrice> findAllByOrderByCropNameAscMarketNameAsc();
    List<MarketPrice> findByCropNameContainingIgnoreCase(String cropName);
}
