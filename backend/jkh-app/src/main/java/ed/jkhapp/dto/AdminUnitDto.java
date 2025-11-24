package ed.jkhapp.dto;

public record AdminUnitDto(
        String address,
        String apartmentNumber,
        String personalAccount,
        Double area,
        int residentsCount
) {}