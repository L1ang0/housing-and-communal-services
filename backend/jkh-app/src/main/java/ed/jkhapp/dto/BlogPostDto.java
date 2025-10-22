package ed.jkhapp.dto;

import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonFormat;

public record BlogPostDto(
        Long id,
        String title,
        String excerpt,
        String fullText,
        String category,
        String imageUrl,

        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
        LocalDateTime createdAt
) {}