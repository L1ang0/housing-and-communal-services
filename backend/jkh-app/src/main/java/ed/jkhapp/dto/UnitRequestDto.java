package ed.jkhapp.dto;

public record UnitRequestDto(
        String address,
        String apartmentNumber,
        String personalAccount,
        String confirmationCode,
        Double area,
        int residentsCount
) {}