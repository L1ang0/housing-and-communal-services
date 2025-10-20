package ed.jkhapp.repository;

import ed.jkhapp.model.Tariff;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface TariffRepository extends JpaRepository<Tariff, Long> {
    /**
     * Находит активный тариф для конкретной услуги на указанную дату.
     * @param serviceId ID услуги.
     * @param date Дата, на которую нужно найти тариф.
     * @return Optional<Tariff>
     */
    @Query("SELECT t FROM Tariff t WHERE t.service.id = :serviceId AND t.startDate <= :date AND (t.endDate IS NULL OR t.endDate >= :date)")
    Optional<Tariff> findActiveTariffForService(@Param("serviceId") Long serviceId, @Param("date") LocalDate date);
}
