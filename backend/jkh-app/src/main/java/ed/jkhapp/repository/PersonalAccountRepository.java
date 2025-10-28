package ed.jkhapp.repository;

import ed.jkhapp.model.PersonalAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PersonalAccountRepository extends JpaRepository<PersonalAccount, Long> {
    // Поиск всех счетов по ID владельца
    List<PersonalAccount> findByOwnerId(Long ownerId);
}