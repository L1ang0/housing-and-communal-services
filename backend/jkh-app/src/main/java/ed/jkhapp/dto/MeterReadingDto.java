package ed.jkhapp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MeterReadingDto(
        Long id,
        LocalDate readingDate,
        BigDecimal value
) {}