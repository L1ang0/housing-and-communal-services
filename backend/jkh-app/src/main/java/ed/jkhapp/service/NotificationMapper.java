package ed.jkhapp.service;

import ed.jkhapp.dto.NotificationDto;
import ed.jkhapp.model.Notification;
import org.springframework.stereotype.Component;

import java.time.format.DateTimeFormatter;

@Component
public class NotificationMapper {


    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;


    public NotificationDto toDto(Notification notification) {
        if (notification == null) {
            return null;
        }

        return new NotificationDto(
                notification.getId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.isRead(),
                notification.getCreatedAt() != null ? FORMATTER.format(notification.getCreatedAt()) : null,
                notification.getLink()
        );
    }
}