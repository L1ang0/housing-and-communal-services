package ed.jkhapp.dto;

import java.time.LocalDate;

public record CreateMeterDto(
        Long unitId,
        Long serviceTypeId,
        String serialNumber,
        LocalDate installationDate
) {}