package ed.jkhapp.repository;


import ed.jkhapp.model.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {
    /**
     * Находит лицевой счет по его уникальному номеру.
     * @param accountNumber Номер лицевого счета.
     * @return Optional<Account>
     */
    Optional<Account> findByAccountNumber(String accountNumber);

    /**
     * Находит все лицевые счета, привязанные к конкретному жилому помещению.
     * @param unitId ID жилого помещения.
     * @return Список лицевых счетов.
     */
    List<Account> findByResidentialUnit_Id(Long unitId);

    /**
     * Находит все лицевые счета, принадлежащие пользователю (через его жилые помещения).
     * @param userId ID пользователя.
     * @return Список лицевых счетов.
     */
    @Query("SELECT a FROM Account a WHERE a.residentialUnit.owner.id = :userId")
    List<Account> findByOwnerId(@Param("userId") Long userId);
}
