package ed.jkhapp.dto;

import java.time.LocalDateTime;

public record UnitDetailsDto(
        Long id,
        String address,
        String apartmentNumber,
        String personalAccount,
        Double area,
        int residentsCount,
        String status,
        LocalDateTime createdAt,
        Long ownerId
) {}