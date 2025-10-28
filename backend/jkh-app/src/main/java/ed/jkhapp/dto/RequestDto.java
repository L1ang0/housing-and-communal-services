package ed.jkhapp.dto;

import java.time.LocalDateTime;
import java.util.List;

// DTO для отображения заявки
public record RequestDto(
        Long id,
        String title,
        String description,
        String status,
        LocalDateTime createdAt,
        // Информация об объекте
        Long unitId,
        String unitAddress,
        // Информация о создателе
        Long userId,
        String creatorFullName,
        // Информация об исполнителе
        Long assigneeId,
        String assigneeFullName,
        List<CommentDto> comments,
        LocalDateTime updatedAt
) {}