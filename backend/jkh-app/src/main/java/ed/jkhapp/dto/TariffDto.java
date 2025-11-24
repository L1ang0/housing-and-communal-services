package ed.jkhapp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TariffDto(
        Long id,
        Long serviceTypeId,
        String serviceTypeName,
        BigDecimal price,
        String unitOfMeasurement,
        LocalDate effectiveDate
) {
    public TariffDto(Long id, Long serviceTypeId, String serviceTypeName, BigDecimal price, String unitOfMeasurement, LocalDate effectiveDate) {
        this.id = id;
        this.serviceTypeId = serviceTypeId;
        this.serviceTypeName = serviceTypeName;
        this.price = price;
        this.unitOfMeasurement = unitOfMeasurement;
        this.effectiveDate = effectiveDate;
    }
}