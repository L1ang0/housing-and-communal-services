package ed.jkhapp.service;

import ed.jkhapp.dto.RequestCreateDto;
import ed.jkhapp.dto.RequestDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.Request;
import ed.jkhapp.model.User;
import ed.jkhapp.model.enums.RequestStatus;
import ed.jkhapp.repository.RequestRepository;
import ed.jkhapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class RequestServiceTest {

//    @Mock
//    private RequestRepository requestRepository;
//
//    @Mock
//    private UserRepository userRepository;
//
//    @InjectMocks
//    private RequestService requestService;
//
//    private User testUser;
//
//    @BeforeEach
//    void setUp() {
//        testUser = new User();
//        testUser.setId(1);
//        testUser.setUsername("testuser");
//        testUser.setFullName("Тестовый Пользователь");
//    }
//
//    @Test
//    void createRequest_WhenUserExists_ShouldSaveAndReturnDto() {
//        // Arrange
//        RequestCreateDto createDto = new RequestCreateDto();
//        createDto.setTitle("Новая заявка");
//        createDto.setDescription("Описание");
//
//        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
//        when(requestRepository.save(any(Request.class))).thenAnswer(invocation -> {
//            Request savedRequest = invocation.getArgument(0);
//            savedRequest.setId(100); // Симулируем, что БД присвоила ID
//            return savedRequest;
//        });
//
//        // Act
//        RequestDto resultDto = requestService.createRequest(createDto, "testuser");
//
//        // Assert
//        assertNotNull(resultDto);
//        assertEquals(100, resultDto.getId());
//        assertEquals("Новая заявка", resultDto.getTitle());
//        assertEquals(RequestStatus.Открыта.name(), resultDto.getStatus());
//        assertEquals(testUser.getId(), resultDto.getUserId());
//        assertEquals(testUser.getFullName(), resultDto.getUserFullName());
//        verify(requestRepository).save(any(Request.class));
//    }
//
//    @Test
//    void createRequest_WhenUserDoesNotExist_ShouldThrowResourceNotFoundException() {
//        // Arrange
//        RequestCreateDto createDto = new RequestCreateDto();
//        when(userRepository.findByUsername("unknown")).thenReturn(Optional.empty());
//
//        // Act & Assert
//        assertThrows(ResourceNotFoundException.class, () -> {
//            requestService.createRequest(createDto, "unknown");
//        });
//    }
}