package ed.jkhapp.controller;

import ed.jkhapp.dto.MessageResponseDto;
import ed.jkhapp.dto.NotificationDto; // <-- Убедитесь, что импорт правильный (наш новый record)
import ed.jkhapp.service.NotificationService;
import ed.jkhapp.service.UserDetailsImpl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails; // Используем интерфейс для надежности
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600)
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyNotifications(@AuthenticationPrincipal UserDetails userDetails) {
        // --- НАЧАЛО ДИАГНОСТИЧЕСКОГО БЛОКА ---
        try {
            System.out.println("\n\n!!!!!!!!!! ВХОДИМ В БЛОК TRY В КОНТРОЛЛЕРЕ. ВЫЗЫВАЕМ СЕРВИС... !!!!!!!!!!");

            // Вызываем ваш обычный код, который сейчас ломается
            List<NotificationDto> notifications = notificationService.getNotificationsForUser(userDetails.getUsername());

            System.out.println("!!!!!!!!!! СЕРВИС ОТРАБОТАЛ УСПЕШНО! ПЫТАЕМСЯ ВЕРНУТЬ РЕЗУЛЬТАТ... !!!!!!!!!!\n\n");

            return ResponseEntity.ok(notifications);

        } catch (Exception e) {
            // ЕСЛИ ЧТО-НИБУДЬ ВНУТРИ БЛОКА TRY СЛОМАЕТСЯ, МЫ ПОПАДЕМ СЮДА
            System.err.println("\n\n\n!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
            System.err.println("!!!!!!!!!! ОШИБКА ПОЙМАНА! ВОТ ЕЕ ПОЛНЫЙ ТЕКСТ: !!!!!!!!!!");

            // ЭТА КОМАНДА ГАРАНТИРОВАННО РАСПЕЧАТАЕТ ПОЛНУЮ ОШИБКУ В КОНСОЛЬ
            e.printStackTrace();

            System.err.println("!!!!!!!!!! КОНЕЦ ТЕКСТА ОШИБКИ. СКОПИРУЙТЕ ВСЁ, ЧТО ВЫШЕ. !!!!!!!!!!");
            System.err.println("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!\n\n\n");

            // Возвращаем на фронтенд ошибку с понятным сообщением
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Произошла критическая ошибка на сервере. Полный stack trace был выведен в консоль бэкенда.");
        }
    }

    // Этот метод тоже нужно обновить, чтобы он использовал UserDetails
    @PostMapping("/{id}/read")
    public ResponseEntity<?> markNotificationAsRead(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        // Чтобы получить ID, нам нужно безопасно привести тип
        if (userDetails instanceof UserDetailsImpl customUserDetails) {
            notificationService.markAsRead(id, customUserDetails.getId());
            return ResponseEntity.ok(new MessageResponseDto("Notification marked as read."));
        }
        // Если что-то пошло не так с типом пользователя
        return ResponseEntity.status(500).body(new MessageResponseDto("Error processing user details"));
    }
}