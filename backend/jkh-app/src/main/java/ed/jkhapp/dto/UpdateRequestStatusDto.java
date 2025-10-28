package ed.jkhapp.dto;

// DTO для изменения статуса
public record UpdateRequestStatusDto(
        String status // Новый статус (IN_PROGRESS, COMPLETED, etc.)
) {}