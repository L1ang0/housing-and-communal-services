package ed.jkhapp.dto;

import java.math.BigDecimal;

public record InvoiceDetailDto(
        String serviceTypeName,
        BigDecimal consumption,
        BigDecimal pricePerUnit,
        String unitOfMeasurement,
        String calculationNote,
        BigDecimal amount
) {}