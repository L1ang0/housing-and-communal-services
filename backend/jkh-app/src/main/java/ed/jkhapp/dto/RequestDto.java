package ed.jkhapp.dto;

import java.time.LocalDateTime;
import java.util.List;

public record RequestDto(
        Long id,
        String title,
        String description,
        String status,
        LocalDateTime createdAt,
        Long unitId,
        String unitAddress,
        Long userId,
        String creatorFullName,
        Long assigneeId,
        String assigneeFullName,
        List<CommentDto> comments,
        LocalDateTime updatedAt
) {}