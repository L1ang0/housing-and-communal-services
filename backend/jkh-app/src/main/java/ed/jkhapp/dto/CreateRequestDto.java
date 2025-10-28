package ed.jkhapp.dto;

// DTO для создания заявки
public record CreateRequestDto(
        Long unitId, // ID объекта, к которому относится заявка
        String title,
        String description
) {}