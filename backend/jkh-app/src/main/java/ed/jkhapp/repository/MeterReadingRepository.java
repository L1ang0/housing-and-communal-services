package ed.jkhapp.repository;

import ed.jkhapp.model.MeterReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MeterReadingRepository extends JpaRepository<MeterReading, Long> {
    List<MeterReading> findTop2ByMeterIdOrderByReadingDateDesc(Long meterId);

    List<MeterReading> findTop2ByMeterIdAndReadingDateLessThanEqualOrderByReadingDateDesc(Long meterId, LocalDate date);

    List<MeterReading> findByMeterId(Long meterId);

    List<MeterReading> findTop6ByMeterIdOrderByReadingDateDesc(Long meterId);

    List<MeterReading> findTop2ByMeterIdAndReadingDateBetweenOrderByReadingDateDesc(Long id, LocalDate localDate, LocalDate localDate1);
}