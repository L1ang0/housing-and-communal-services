package ed.jkhapp.dto;

import java.time.LocalDate;

public record UpdateMeterDto(
        Long unitId,
        Long serviceTypeId,
        String serialNumber,
        LocalDate installationDate
) {}