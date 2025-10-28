package ed.jkhapp.dto;
import java.time.LocalDateTime;

public record CommentDto(
        Long id,
        String text,
        LocalDateTime createdAt,
        Long authorId,
        String authorFullName
) {}