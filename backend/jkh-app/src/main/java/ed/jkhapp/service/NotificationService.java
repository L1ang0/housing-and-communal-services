package ed.jkhapp.service;

import ed.jkhapp.dto.NotificationDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.Notification;
import ed.jkhapp.model.User;
import ed.jkhapp.repository.NotificationRepository;
import ed.jkhapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final NotificationMapper notificationMapper; // <-- ВНЕДРЯЕМ НАШ НОВЫЙ МАППЕР

    // Обновляем конструктор
    public NotificationService(NotificationRepository notificationRepository,
                               UserRepository userRepository,
                               NotificationMapper notificationMapper) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.notificationMapper = notificationMapper;
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> getNotificationsForUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        List<Notification> notifications = notificationRepository.findByUser_IdOrderByCreatedAtDesc(user.getId());

        // Используем наш надежный маппер для преобразования
        return notifications.stream()
                .map(notificationMapper::toDto) // <-- Элегантно и безопасно
                .collect(Collectors.toList());
    }

    @Transactional
    public void createNotification(User user, String title, String message) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRead(false);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (!notification.getUser().getId().equals(userId)) {
            throw new SecurityException("Permission denied.");
        }
        // Этот вызов теперь соответствует новому сеттеру setRead()
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    // Старый метод mapToDto больше не нужен, удаляем его.
    /*
    private NotificationDto mapToDto(Notification notification) { ... }
    */
}