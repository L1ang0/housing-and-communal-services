package ed.jkhapp.repository;

import ed.jkhapp.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    /**
     * Находит все уведомления для конкретного пользователя, отсортированные по дате (сначала новые).
     * @param userId ID пользователя.
     * @return Список уведомлений.
     */
    List<Notification> findByUser_IdOrderByCreatedAtDesc(Long userId); // Этот метод не трогаем


    List<Notification> findByUser_IdAndReadFalse(Long userId);
}
