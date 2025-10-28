package ed.jkhapp.dto;

// Используем record для максимальной простоты и надежности.
// Никаких геттеров, сеттеров, конструкторов - все генерируется автоматически и безошибочно.
// Дату представляем как простую строку (String), чтобы исключить ВСЕ проблемы с сериализацией.
public record NotificationDto(
        Long id,
        String title,
        String message,
        boolean read,
        String createdAt,
        String link
) {
}