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
    private final NotificationMapper notificationMapper;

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

        return notifications.stream()
                .map(notificationMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void createNotification(User user, String title, String message) {
        createNotification(user, title, message, null);
    }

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

    @Transactional
    public void createMassNotification(List<User> users, String title, String message) {
        for (User user : users) {
            createNotification(user, title, message);
        }
    }

    @Transactional
    public void createMassNotification(List<User> users, String title, String message, String link) {
        for (User user : users) {
            createNotification(user, title, message, link);
        }
    }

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

}