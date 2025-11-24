package ed.jkhapp.repository;

import ed.jkhapp.model.Meter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeterRepository extends JpaRepository<Meter, Long> {
    @Query("SELECT m FROM Meter m JOIN m.residentialUnit ru WHERE ru.owner.id = :ownerId")
    List<Meter> findByResidentialUnitOwnerId(Long ownerId);
    Optional<Meter> findByResidentialUnitIdAndServiceTypeId(Long unitId, Long serviceTypeId);
}