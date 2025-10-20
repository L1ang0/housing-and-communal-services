package ed.jkhapp.repository;

import ed.jkhapp.model.Role;
import ed.jkhapp.model.enums.ERole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {
    /**
     * Находит роль по ее имени (enum).
     * @param name Имя роли (ERole).
     * @return Optional<Role>
     */
    Optional<Role> findByName(ERole name);
}
