package ed.jkhapp.repository;

import ed.jkhapp.model.BlogPost;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BlogPostRepository extends JpaRepository<BlogPost, Long> {
    // Найти все посты, отсортированные по дате (сначала новые)
    List<BlogPost> findAllByOrderByCreatedAtDesc();
}