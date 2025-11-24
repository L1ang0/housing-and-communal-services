package ed.jkhapp.service;

import ed.jkhapp.dto.ExchangeRateResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class CurrencyService {

    private static final Logger log = LoggerFactory.getLogger(CurrencyService.class);
    private static final BigDecimal FALLBACK_EUR_TO_BYN_RATE = new BigDecimal("3.5");

    private final RestTemplate restTemplate;
    @Value("${exchangerate.api.key}") private String apiKey;
    @Value("${exchangerate.api.url}") private String apiUrl;

    public CurrencyService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @Cacheable("bynToEurRate")
    public BigDecimal getBynToEurRate() {
        log.info("Кэш пуст. Запрашиваю актуальный курс BYN -> EUR...");
        String requestUrl = apiUrl + apiKey + "/latest/BYN";

        try {
            ExchangeRateResponse response = restTemplate.getForObject(requestUrl, ExchangeRateResponse.class);
            if (response != null && "success".equals(response.result()) && response.conversionRates().containsKey("EUR")) {
                BigDecimal rate = response.conversionRates().get("EUR");
                log.info("Получен актуальный курс: 1 BYN = {} EUR", rate);
                return rate;
            }
        } catch (Exception e) {
            log.error("Не удалось получить курс валют от API: {}", e.getMessage());
        }

        BigDecimal fallbackRateForBynToEur = BigDecimal.ONE.divide(FALLBACK_EUR_TO_BYN_RATE, 6, RoundingMode.HALF_UP);
        log.warn("Используется резервный курс: 1 BYN = {} EUR", fallbackRateForBynToEur);
        return fallbackRateForBynToEur;
    }
}