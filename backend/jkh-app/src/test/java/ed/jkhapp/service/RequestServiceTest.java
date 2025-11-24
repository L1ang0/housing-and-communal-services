package ed.jkhapp.service;

import ed.jkhapp.dto.CreateRequestDto;
import ed.jkhapp.dto.RequestDto;
import ed.jkhapp.dto.UpdateRequestDto;
import ed.jkhapp.dto.UpdateRequestStatusDto;
import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.model.*;
import ed.jkhapp.model.enums.ERole;
import ed.jkhapp.model.enums.RequestStatus;
import ed.jkhapp.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RequestServiceTest {

    @Mock private RequestRepository requestRepository;
    @Mock private UserRepository userRepository;
    @Mock private ResidentialUnitRepository unitRepository;
    @Mock private RequestCommentRepository commentRepository;
    @Mock private NotificationService notificationService;


    @InjectMocks
    private RequestService requestService;

    private User resident;
    private User employee;
    private ResidentialUnit unit;
    private Request request;
    private CreateRequestDto createDto;

    @BeforeEach
    void setUp() {
        resident = new User();
        resident.setId(1L);
        resident.setUsername("resident");
        resident.setFullName("Жилец Тестовый");

        employee = new User();
        employee.setId(2L);
        employee.setUsername("employee");
        employee.setFullName("Сотрудник Тестовый");

        Role employeeRole = new Role();
        employeeRole.setName(ERole.ROLE_EMPLOYEE);
        employee.setRoles(Set.of(employeeRole));

        unit = new ResidentialUnit();
        unit.setId(1L);
        unit.setOwner(resident);
        unit.setAddress("ул. Тестовая, 1");

        request = new Request();
        request.setId(1L);
        request.setUser(resident);
        request.setResidentialUnit(unit);
        request.setStatus(RequestStatus.OPEN);
        request.setTitle("Тестовая заявка");
        request.setComments(new ArrayList<>());
        // --- ИЗМЕНЕНИЕ: setAttachments удален ---

        // --- ИЗМЕНЕНИЕ: Создаем DTO без списка URL ---
        createDto = new CreateRequestDto(1L, "Новая тема", "Описание");
    }

    @Test
    @DisplayName("1. Успешное создание новой заявки")
    void createRequest_ShouldSaveAndReturnDto() {
        when(userRepository.findByUsername("resident")).thenReturn(Optional.of(resident));
        when(unitRepository.findById(1L)).thenReturn(Optional.of(unit));
        when(requestRepository.save(any(Request.class))).thenAnswer(inv -> inv.getArgument(0));

        RequestDto result = requestService.createRequest(createDto, "resident");

        assertNotNull(result);
        assertEquals("Новая тема", result.title());
        assertEquals(RequestStatus.OPEN.name(), result.status());
        // --- ИЗМЕНЕНИЕ: Проверки для attachments удалены ---
        verify(requestRepository).save(any(Request.class));
    }

    @Test
    @DisplayName("2. Успешное получение всех заявок (для персонала)")
    void getAllRequests_ShouldReturnListOfDtos() {
        when(requestRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(request));
        List<RequestDto> result = requestService.getAllRequests();
        assertFalse(result.isEmpty());
        assertEquals(1, result.size());
        verify(requestRepository).findAllByOrderByCreatedAtDesc();
    }

    @Test
    @DisplayName("3. Успешное получение своих заявок (для жильца)")
    void getMyRequests_ShouldReturnListOfDtos() {
        when(userRepository.findByUsername("resident")).thenReturn(Optional.of(resident));
        when(requestRepository.findByUserIdOrderByCreatedAtDesc(1L)).thenReturn(List.of(request));
        List<RequestDto> result = requestService.getMyRequests("resident");
        assertFalse(result.isEmpty());
        assertEquals(1, result.size());
        verify(requestRepository).findByUserIdOrderByCreatedAtDesc(1L);
    }

    @Test
    @DisplayName("4. Сотрудник успешно берет заявку в работу")
    void updateRequestStatus_ToInProgress_ShouldSetAssignee() {
        UpdateRequestStatusDto statusDto = new UpdateRequestStatusDto("IN_PROGRESS");
        when(requestRepository.findById(1L)).thenReturn(Optional.of(request));
        when(userRepository.findByUsername("employee")).thenReturn(Optional.of(employee));
        when(requestRepository.save(any(Request.class))).thenReturn(request);

        RequestDto result = requestService.updateRequestStatus(1L, statusDto, "employee");

        assertEquals(RequestStatus.IN_PROGRESS.name(), result.status());
        assertNotNull(request.getAssignee());
        assertEquals(employee.getId(), request.getAssignee().getId());
        verify(notificationService).createNotification(any(), any(), any());
    }

    @Test
    @DisplayName("5. Сотрудник успешно выполняет заявку")
    void updateRequestStatus_ToCompleted_ShouldChangeStatus() {
        request.setStatus(RequestStatus.IN_PROGRESS);
        UpdateRequestStatusDto statusDto = new UpdateRequestStatusDto("COMPLETED");
        when(requestRepository.findById(1L)).thenReturn(Optional.of(request));
        when(userRepository.findByUsername("employee")).thenReturn(Optional.of(employee));
        when(requestRepository.save(any(Request.class))).thenReturn(request);

        RequestDto result = requestService.updateRequestStatus(1L, statusDto, "employee");

        assertEquals(RequestStatus.COMPLETED.name(), result.status());
    }

    @Test
    @DisplayName("6. Ошибка при попытке редактировать заявку не в статусе OPEN")
    void updateRequest_WhenStatusIsNotOpen_ShouldThrowException() {
        request.setStatus(RequestStatus.IN_PROGRESS);
        when(requestRepository.findById(1L)).thenReturn(Optional.of(request));

        assertThrows(BadRequestException.class, () -> {
            requestService.updateRequest(1L, new UpdateRequestDto("Новая тема", "Описание"));
        });
    }

    @Test
    @DisplayName("7. Жилец успешно добавляет комментарий к своей заявке")
    void addComment_ByOwner_ShouldSucceed() {
        when(requestRepository.findById(1L)).thenReturn(Optional.of(request));
        when(userRepository.findByUsername("resident")).thenReturn(Optional.of(resident));
        when(commentRepository.save(any(RequestComment.class))).thenAnswer(inv -> inv.getArgument(0));

        assertDoesNotThrow(() -> {
            requestService.addComment(1L, "Новый комментарий", "resident");
        });
        verify(commentRepository).save(any(RequestComment.class));
    }

    @Test
    @DisplayName("8. Успешное удаление заявки")
    void cancelRequest_WhenExists_ShouldDelete() {
        when(requestRepository.existsById(1L)).thenReturn(true);
        doNothing().when(requestRepository).deleteById(1L);

        assertDoesNotThrow(() -> {
            requestService.cancelRequest(1L);
        });

        verify(requestRepository).deleteById(1L);
    }

}