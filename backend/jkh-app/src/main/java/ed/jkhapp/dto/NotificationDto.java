package ed.jkhapp.dto;

public record NotificationDto(
        Long id,
        String title,
        String message,
        boolean read,
        String createdAt,
        String link
) {
}