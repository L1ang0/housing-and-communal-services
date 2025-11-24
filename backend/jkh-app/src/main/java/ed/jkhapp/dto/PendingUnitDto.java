package ed.jkhapp.dto;

import java.time.LocalDateTime;

public record PendingUnitDto(
        Long unitId,
        String address,
        String apartmentNumber,
        String personalAccount,
        String confirmationCode,
        Long ownerId,
        String ownerFullName,
        String ownerUsername,
        LocalDateTime createdAt,
        Double area,
        int residentsCount
) {}