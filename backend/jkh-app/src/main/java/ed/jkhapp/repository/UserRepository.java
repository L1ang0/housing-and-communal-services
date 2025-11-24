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

    Optional<User> findByUsername(String username);
    Boolean existsByUsername(String username);
    Optional<User> findByEmail(String email);
    List<User> findByRoles_Name(ERole name);
    List<User> findByRoles_NameIn(Set<ERole> names);
    Boolean existsByEmail(String email);

}