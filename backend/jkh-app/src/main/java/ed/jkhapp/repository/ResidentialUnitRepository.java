package ed.jkhapp.repository;

import ed.jkhapp.model.ResidentialUnit;
import ed.jkhapp.model.enums.UnitStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResidentialUnitRepository extends JpaRepository<ResidentialUnit, Long> {
    /**
     * Находит все жилые помещения, принадлежащие конкретному пользователю.
     * @param ownerId ID пользователя-владельца.
     * @return Список жилых помещений.
     */
    List<ResidentialUnit> findByOwner_Id(Long ownerId);
    List<ResidentialUnit> findByOwnerId(Long ownerId);
    List<ResidentialUnit> findByStatus(UnitStatus status);
}