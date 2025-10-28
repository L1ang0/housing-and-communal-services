package ed.jkhapp.repository;

import ed.jkhapp.model.Tariff;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TariffRepository extends JpaRepository<Tariff, Long> {
    List<Tariff> findByServiceTypeIdOrderByEffectiveDateDesc(Long serviceTypeId);

    boolean existsByServiceTypeId(Long id);
}