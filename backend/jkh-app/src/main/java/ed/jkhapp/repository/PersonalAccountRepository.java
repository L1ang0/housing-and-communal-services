package ed.jkhapp.repository;

import ed.jkhapp.model.PersonalAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PersonalAccountRepository extends JpaRepository<PersonalAccount, Long> {
    List<PersonalAccount> findByOwnerId(Long ownerId);
    Optional<PersonalAccount> findByResidentialUnitId(Long unitId);
}