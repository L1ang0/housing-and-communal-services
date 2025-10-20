package ed.jkhapp.service;

import ed.jkhapp.dto.RequestCreateDto;
import ed.jkhapp.dto.RequestDto;
import ed.jkhapp.dto.RequestUpdateDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.Request;
import ed.jkhapp.model.User;
import ed.jkhapp.model.enums.RequestStatus;
import ed.jkhapp.repository.RequestRepository;
import ed.jkhapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RequestService {

    private final RequestRepository requestRepository;
    private final UserRepository userRepository;
    // private final NotificationService notificationService; // Для отправки уведомлений

    public RequestService(RequestRepository requestRepository, UserRepository userRepository) {
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public RequestDto createRequest(RequestCreateDto createDto, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Request request = new Request();
        request.setTitle(createDto.getTitle());
        request.setDescription(createDto.getDescription());
        request.setUser(user);
        request.setStatus(RequestStatus.Открыта);
        request.setCreatedAt(LocalDateTime.now());
        request.setUpdatedAt(LocalDateTime.now());

        Request savedRequest = requestRepository.save(request);
        return mapToDto(savedRequest);
    }

    @Transactional(readOnly = true)
    public List<RequestDto> getRequestsForUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return requestRepository.findByUser_IdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RequestDto> getAllRequests() {
        return requestRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public RequestDto updateRequestStatus(Long requestId, RequestUpdateDto updateDto) {
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found with id: " + requestId));

        // Преобразуем строку в Enum, обрабатывая возможные ошибки
        RequestStatus newStatus = RequestStatus.valueOf(updateDto.getStatus());
        request.setStatus(newStatus);
        request.setUpdatedAt(LocalDateTime.now());

        Request updatedRequest = requestRepository.save(request);

        // Здесь можно добавить логику отправки уведомления пользователю
        // notificationService.createNotification(request.getUser(), "Статус вашей заявки изменен", ...);

        return mapToDto(updatedRequest);
    }

    // Вспомогательный метод для маппинга Entity в DTO
    private RequestDto mapToDto(Request request) {
        RequestDto dto = new RequestDto();
        dto.setId(request.getId());
        dto.setTitle(request.getTitle());
        dto.setDescription(request.getDescription());
        dto.setStatus(request.getStatus().name());
        dto.setCreatedAt(request.getCreatedAt());
        dto.setUpdatedAt(request.getUpdatedAt());
        dto.setUserId(request.getUser().getId());
        dto.setUserFullName(request.getUser().getFullName());
        return dto;
    }
}
