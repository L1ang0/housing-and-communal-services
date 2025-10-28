package ed.jkhapp.service;

import ed.jkhapp.dto.CommentDto;
import ed.jkhapp.dto.CreateRequestDto;
import ed.jkhapp.dto.RequestDto;
import ed.jkhapp.dto.UpdateRequestDto; // <-- Убедитесь, что этот импорт есть
import ed.jkhapp.dto.UpdateRequestStatusDto;
import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.*;
import ed.jkhapp.model.enums.ERole;
import ed.jkhapp.model.enums.RequestStatus;
import ed.jkhapp.repository.*;
import org.hibernate.Hibernate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set; // <-- Добавьте импорт
import java.util.stream.Collectors;

@Service
public class RequestService {

    private final RequestRepository requestRepository;
    private final UserRepository userRepository;
    private final ResidentialUnitRepository unitRepository;
    private final RequestCommentRepository commentRepository;
    private final NotificationService notificationService;

    public RequestService(RequestRepository rr, UserRepository ur, ResidentialUnitRepository unitRepo, RequestCommentRepository commentRepo, NotificationService ns) {
        this.requestRepository = rr;
        this.userRepository = ur;
        this.unitRepository = unitRepo;
        this.commentRepository = commentRepo;
        this.notificationService = ns;
    }

    // --- ОСНОВНЫЕ МЕТОДЫ ДЛЯ ЗАЯВОК ---

    @Transactional
    public RequestDto createRequest(CreateRequestDto dto, String username) {
        User creator = userRepository.findByUsername(username).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        ResidentialUnit unit = unitRepository.findById(dto.unitId())
                .orElseThrow(() -> new ResourceNotFoundException("Объект не найден"));

        if (!unit.getOwner().getId().equals(creator.getId())) {
            throw new AccessDeniedException("Вы не можете создавать заявки для чужого объекта.");
        }

        Request request = new Request();
        request.setTitle(dto.title());
        request.setDescription(dto.description());
        request.setResidentialUnit(unit);
        request.setUser(creator);
        request.setStatus(RequestStatus.OPEN);

        Request savedRequest = requestRepository.save(request);

        String linkToRequest = "/requests#request-" + savedRequest.getId();

        List<User> staff = userRepository.findByRoles_NameIn(Set.of(ERole.ROLE_EMPLOYEE, ERole.ROLE_ADMIN));
        for (User employee : staff) {
            // Передаем ссылку в метод создания уведомления
            notificationService.createNotification(employee, "Новая заявка #" + savedRequest.getId(),
                    "Пользователь " + creator.getFullName() + " создал(а) новую заявку...", linkToRequest);
        }
        return mapToDto(savedRequest);
    }

    @Transactional(readOnly = true)
    public List<RequestDto> getMyRequests(String username) {
        User user = userRepository.findByUsername(username).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return requestRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RequestDto> getAllRequests() {
        return requestRepository.findAllByOrderByCreatedAtDesc().stream().map(this::mapToDto).collect(Collectors.toList());
    }

    // --- ДОБАВЬТЕ ЭТОТ ПРИВАТНЫЙ МЕТОД-ПЕРЕВОДЧИК ---
    private String translateStatus(RequestStatus status) {
        switch (status) {
            case OPEN: return "Открыта";
            case IN_PROGRESS: return "В работе";
            case COMPLETED: return "Выполнена";
            case CLOSED: return "Закрыта";
            default: return status.name();
        }
    }

    @Transactional
    public RequestDto updateRequestStatus(Long requestId, UpdateRequestStatusDto dto, String employeeUsername) {
        Request request = requestRepository.findById(requestId).orElseThrow(() -> new ResourceNotFoundException("Заявка не найдена"));
        User employee = userRepository.findByUsername(employeeUsername).orElseThrow(() -> new ResourceNotFoundException("Сотрудник не найден"));

        RequestStatus newStatus = RequestStatus.valueOf(dto.status());

        if (request.getStatus() == RequestStatus.OPEN && newStatus == RequestStatus.IN_PROGRESS) {
            request.setAssignee(employee);
        }

        request.setStatus(newStatus);
        Request savedRequest = requestRepository.save(request);

        // Уведомляем автора заявки об изменении статуса
        notificationService.createNotification(request.getUser(), "Статус вашей заявки #" + requestId + " изменен",
                "Сотрудник " + employee.getFullName() + " изменил статус на: '" + translateStatus(newStatus) + "'");

        return mapToDto(savedRequest);
    }

    @Transactional
    public RequestDto updateRequest(Long requestId, UpdateRequestDto dto) {
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Заявка не найдена"));

        if (request.getStatus() != RequestStatus.OPEN) {
            throw new BadRequestException("Невозможно редактировать заявку, которая уже находится в работе.");
        }

        request.setTitle(dto.title());
        request.setDescription(dto.description());
        return mapToDto(requestRepository.save(request));
    }

    @Transactional
    public void cancelRequest(Long requestId) {
        if (!requestRepository.existsById(requestId)) {
            throw new ResourceNotFoundException("Заявка не найдена");
        }
        requestRepository.deleteById(requestId);
    }

    // --- МЕТОДЫ ДЛЯ ПРОВЕРКИ ПРАВ В @PreAuthorize ---

    public boolean isRequestOwner(Authentication authentication, Long requestId) {
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        Request request = requestRepository.findById(requestId).orElse(null);
        return request != null && request.getUser().getId().equals(userDetails.getId());
    }

    public boolean canCancelRequest(Authentication authentication, Long requestId) {
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        Request request = requestRepository.findById(requestId).orElse(null);
        if (request == null) return false;

        boolean isOwner = request.getUser().getId().equals(userDetails.getId());
        boolean isEmployee = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_EMPLOYEE"));

        return (isOwner && request.getStatus() == RequestStatus.OPEN) || isEmployee;
    }

    // --- МЕТОДЫ ДЛЯ КОММЕНТАРИЕВ ---
    @Transactional
    public CommentDto addComment(Long requestId, String text, String username) {
        Request request = requestRepository.findById(requestId).orElseThrow(() -> new ResourceNotFoundException("Заявка не найдена"));
        User author = userRepository.findByUsername(username).orElseThrow(() -> new ResourceNotFoundException("Пользователь не найден"));

        boolean isOwner = request.getUser().getId().equals(author.getId());
        boolean isStaff = author.getRoles().stream().anyMatch(role ->
                role.getName() == ERole.ROLE_EMPLOYEE || role.getName() == ERole.ROLE_ADMIN);

        if (!isOwner && !isStaff) {
            throw new AccessDeniedException("У вас нет прав комментировать эту заявку.");
        }

        RequestComment comment = new RequestComment();
        comment.setText(text);
        comment.setRequest(request);
        comment.setAuthor(author);
        RequestComment savedComment = commentRepository.save(comment);

        String linkToRequest = "/requests#request-" + requestId;

        // Отправляем уведомления о новом комментарии
        if (isOwner) { // Если пишет жилец, уведомляем персонал
            List<User> staffToNotify = userRepository.findByRoles_NameIn(Set.of(ERole.ROLE_EMPLOYEE, ERole.ROLE_ADMIN));
            for (User employee : staffToNotify) {
                // Не отправляем уведомление самому себе, если админ/сотрудник комментирует свою же заявку
                if (!employee.getId().equals(author.getId())) {
                    notificationService.createNotification(employee, "Новый комментарий в заявке #" + requestId,
                            "Жилец " + author.getFullName() + " оставил комментарий.", linkToRequest);
                }
            }
        } else { // Если пишет сотрудник/админ, уведомляем автора заявки
            User requestCreator = request.getUser();
            if (!requestCreator.getId().equals(author.getId())) {
                notificationService.createNotification(requestCreator, "Новый комментарий в вашей заявке #" + requestId,
                        "Сотрудник " + author.getFullName() + " ответил на вашу заявку.", linkToRequest);
            }
        }

        return mapCommentToDto(savedComment);
    }



    // --- МЕТОДЫ-МАППЕРЫ ---

    private RequestDto mapToDto(Request request) {
        Hibernate.initialize(request.getComments());
        List<CommentDto> commentDtos = request.getComments().stream().map(this::mapCommentToDto).collect(Collectors.toList());

        return new RequestDto(
                request.getId(),
                request.getTitle(),
                request.getDescription(),
                request.getStatus().name(),
                request.getCreatedAt(),
                request.getResidentialUnit().getId(),
                request.getResidentialUnit().getAddress() + ", " + (request.getResidentialUnit().getApartmentNumber() != null ? request.getResidentialUnit().getApartmentNumber() : "Частный дом"),
                request.getUser().getId(),
                request.getUser().getFullName(),
                request.getAssignee() != null ? request.getAssignee().getId() : null,
                request.getAssignee() != null ? request.getAssignee().getFullName() : null,
                commentDtos,
                request.getUpdatedAt()
        );
    }

    private CommentDto mapCommentToDto(RequestComment comment) {
        return new CommentDto(
                comment.getId(),
                comment.getText(),
                comment.getCreatedAt(),
                comment.getAuthor().getId(),
                comment.getAuthor().getFullName()

        );
    }
}