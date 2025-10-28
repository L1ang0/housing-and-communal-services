package ed.jkhapp.service;

import ed.jkhapp.dto.NotificationDto;
import ed.jkhapp.model.Notification;
import org.springframework.stereotype.Component;

import java.time.format.DateTimeFormatter;

@Component // Помечаем как компонент, чтобы Spring мог его внедрять
public class NotificationMapper {

    // Определяем формат даты один раз. ISO_LOCAL_DATE_TIME - это стандартный формат типа "2025-10-20T10:15:30"
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    /**
     * Преобразует сущность Notification в DTO.
     * Этот метод прост, надежен и не имеет зависимостей.
     */
    public NotificationDto toDto(Notification notification) {
        if (notification == null) {
            return null;
        }

        // Вручную создаем DTO, гарантируя, что каждый шаг корректен.
        return new NotificationDto(
                notification.getId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.isRead(),
                // Безопасно форматируем дату в строку. Если дата null, вернется null.
                notification.getCreatedAt() != null ? FORMATTER.format(notification.getCreatedAt()) : null,
                notification.getLink()
        );
    }
}