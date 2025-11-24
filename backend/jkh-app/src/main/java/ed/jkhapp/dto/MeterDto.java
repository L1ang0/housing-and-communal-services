package ed.jkhapp.dto;

import java.time.LocalDate;
import java.util.List;

public record MeterDto(
        Long id,
        String serialNumber,
        String serviceTypeName,
        String unitOfMeasurement,
        String unitAddress,
        LocalDate installationDate,
        List<MeterReadingDto> lastReadings
) {}