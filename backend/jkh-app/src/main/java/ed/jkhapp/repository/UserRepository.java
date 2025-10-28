package ed.jkhapp.repository;

import ed.jkhapp.model.User;
import ed.jkhapp.model.enums.ERole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    /**
     * Находит пользователя по его логину (username). Используется для входа в систему.
     * @param username Логин пользователя.
     * @return Optional<User>
     */
    Optional<User> findByUsername(String username);

    /**
     * Проверяет, существует ли пользователь с таким логином. Используется при регистрации.
     * @param username Логин для проверки.
     * @return true, если пользователь существует.
     */
    Boolean existsByUsername(String username);
    Optional<User> findByEmail(String email);
    List<User> findByRoles_Name(ERole name);
    List<User> findByRoles_NameIn(Set<ERole> names);
    /**
     * Проверяет, существует ли пользователь с таким email. Используется при регистрации.
     * @param email Email для проверки.
     * @return true, если пользователь существует.
     */
    Boolean existsByEmail(String email);
}