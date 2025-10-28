package ed.jkhapp.repository;

import ed.jkhapp.model.Request;
import ed.jkhapp.model.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RequestRepository extends JpaRepository<Request, Long> {
    /**
     * Находит все заявки, созданные конкретным пользователем, отсортированные по дате (сначала новые).
     * @param userId ID пользователя.
     * @return Список заявок.
     */
    List<Request> findByUser_IdOrderByCreatedAtDesc(Long userId);

    /**
     * Находит все заявки с определенным статусом (например, для админа, чтобы видеть все открытые заявки).
     * @param status Статус заявки.
     * @return Список заявок.
     */
    List<Request> findByStatusOrderByCreatedAtDesc(RequestStatus status);

    // Найти все заявки, созданные конкретным пользователем
    List<Request> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Найти все заявки (для админов/сотрудников)
    List<Request> findAllByOrderByCreatedAtDesc();
}
