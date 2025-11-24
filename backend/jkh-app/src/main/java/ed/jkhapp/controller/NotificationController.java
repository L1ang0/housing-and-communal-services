package ed.jkhapp.controller;

import ed.jkhapp.dto.MessageResponseDto;
import ed.jkhapp.dto.NotificationDto;
import ed.jkhapp.service.NotificationService;
import ed.jkhapp.service.UserDetailsImpl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600)
@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyNotifications(@AuthenticationPrincipal UserDetails userDetails) {
        try {

            List<NotificationDto> notifications = notificationService.getNotificationsForUser(userDetails.getUsername());

            return ResponseEntity.ok(notifications);

        } catch (Exception e) {

            System.err.println("\n\n\n!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
            System.err.println("!!!!!!!!!! ОШИБКА ПОЙМАНА! ВОТ ЕЕ ПОЛНЫЙ ТЕКСТ: !!!!!!!!!!");

            e.printStackTrace();

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Произошла критическая ошибка на сервере. Полный stack trace был выведен в консоль бэкенда.");
        }

    }

    @PostMapping("/{id}/read")
    public ResponseEntity<?> markNotificationAsRead(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails instanceof UserDetailsImpl customUserDetails) {
            notificationService.markAsRead(id, customUserDetails.getId());
            return ResponseEntity.ok(new MessageResponseDto("Notification marked as read."));
        }
        return ResponseEntity.status(500).body(new MessageResponseDto("Error processing user details"));
    }

    @PostMapping("/read-all")
    public ResponseEntity<?> markAllNotificationsAsRead(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        notificationService.markAllAsRead(userDetails.getId());
        return ResponseEntity.ok(new MessageResponseDto("All notifications marked as read."));
    }
}