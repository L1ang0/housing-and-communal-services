package ed.jkhapp.service;

import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;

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
//        CreateRequestDto createDto = new CreateRequestDto();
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
//        CreateRequestDto createDto = new CreateRequestDto();
//        when(userRepository.findByUsername("unknown")).thenReturn(Optional.empty());
//
//        // Act & Assert
//        assertThrows(ResourceNotFoundException.class, () -> {
//            requestService.createRequest(createDto, "unknown");
//        });
//    }
}