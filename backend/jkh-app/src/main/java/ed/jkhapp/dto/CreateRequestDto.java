package ed.jkhapp.dto;

public record CreateRequestDto(
        Long unitId,
        String title,
        String description
) {}