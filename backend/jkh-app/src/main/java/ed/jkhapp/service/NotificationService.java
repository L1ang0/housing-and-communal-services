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
    // --- ИЗМЕНЕНИЕ: ВНЕДРЯЕМ НАШ МАППЕР ---
    private final NotificationMapper notificationMapper;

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

        // Используем наш маппер для преобразования
        return notifications.stream()
                .map(notificationMapper::toDto)
                .collect(Collectors.toList());
    }

    // --- НАЧАЛО ИЗМЕНЕНИЙ ---

    /**
     * Старый метод для создания уведомлений без ссылки.
     * Теперь он просто вызывает новый метод, передавая null в качестве ссылки.
     */
    @Transactional
    public void createNotification(User user, String title, String message) {
        createNotification(user, title, message, null);
    }

    /**
     * НОВЫЙ, основной метод для создания уведомлений, который принимает ссылку.
     * @param user Кому отправить уведомление.
     * @param title Заголовок.
     * @param message Текст.
     * @param link URL для перехода (может быть null).
     */
    @Transactional
    public void createNotification(User user, String title, String message, String link) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setLink(link); // Сохраняем ссылку
        notification.setRead(false);
        notificationRepository.save(notification);
    }

    // --- КОНЕЦ ИЗМЕНЕНИЙ ---

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (!notification.getUser().getId().equals(userId)) {
            throw new SecurityException("Permission denied.");
        }
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> unreadNotifications = notificationRepository.findByUser_IdAndReadFalse(userId);
        for (Notification notification : unreadNotifications) {
            notification.setRead(true);
        }
        notificationRepository.saveAll(unreadNotifications);
    }
    // Старый метод mapToDto больше не нужен, так как мы используем NotificationMapper.
}