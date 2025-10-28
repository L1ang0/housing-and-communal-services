package ed.jkhapp.repository;

import ed.jkhapp.model.RequestComment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RequestCommentRepository extends JpaRepository<RequestComment, Long> {}