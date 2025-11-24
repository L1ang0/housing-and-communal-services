package ed.jkhapp.repository;

import ed.jkhapp.model.Request;
import ed.jkhapp.model.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RequestRepository extends JpaRepository<Request, Long> {

    List<Request> findByUser_IdOrderByCreatedAtDesc(Long userId);

    List<Request> findByStatusOrderByCreatedAtDesc(RequestStatus status);

    List<Request> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Request> findAllByOrderByCreatedAtDesc();

    List<Request> findByResidentialUnitId(Long unitId);
}
