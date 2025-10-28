package ed.jkhapp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

// Используем record для лаконичности и неизменяемости
public record TariffDto(
        Long id,
        Long serviceTypeId,
        String serviceTypeName, // Полезно для фронтенда
        BigDecimal price,
        String unitOfMeasurement,
        LocalDate effectiveDate
) {
    // Пустой конструктор для совместимости с некоторыми фреймворками, если понадобится
    public TariffDto(Long id, Long serviceTypeId, String serviceTypeName, BigDecimal price, String unitOfMeasurement, LocalDate effectiveDate) {
        this.id = id;
        this.serviceTypeId = serviceTypeId;
        this.serviceTypeName = serviceTypeName;
        this.price = price;
        this.unitOfMeasurement = unitOfMeasurement;
        this.effectiveDate = effectiveDate;
    }
}