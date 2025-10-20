package ed.jkhapp.controller;


import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;

// Используем @SpringBootTest для полноценного интеграционного теста
@SpringBootTest
@AutoConfigureMockMvc
@Transactional // Чтобы каждый тест откатывал изменения в БД
public class AuthControllerTest {

//    @Autowired
//    private MockMvc mockMvc;
//
//    @Autowired
//    private ObjectMapper objectMapper;
//
//    @Autowired
//    private UserRepository userRepository;
//
//    // Очищаем репозиторий перед каждым тестом для чистоты эксперимента
//    @BeforeEach
//    void setUp() {
//        userRepository.deleteAll();
//    }
//
//    @Test
//    public void registerUser_WithValidData_ShouldReturnSuccessMessage() throws Exception {
//        RegisterRequestDto registerDto = new RegisterRequestDto();
//        registerDto.setUsername("testuser");
//        registerDto.setPassword("password123");
//        registerDto.setEmail("test@example.com");
//        registerDto.setFullName("Test User");
//        registerDto.setPhone("12345");
//
//        mockMvc.perform(post("/api/auth/register")
//                        .contentType(MediaType.APPLICATION_JSON)
//                        .content(objectMapper.writeValueAsString(registerDto)))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.message", is("User registered successfully!")));
//    }
//
//    @Test
//    public void registerUser_WhenUsernameIsTaken_ShouldReturnBadRequest() throws Exception {
//        // Сначала создаем пользователя с таким же именем
//        registerUser_WithValidData_ShouldReturnSuccessMessage();
//
//        // Попытка зарегистрировать второго с тем же именем
//        RegisterRequestDto registerDto = new RegisterRequestDto();
//        registerDto.setUsername("testuser"); // Такое же имя
//        registerDto.setPassword("password123");
//        registerDto.setEmail("another@example.com");
//
//        mockMvc.perform(post("/api/auth/register")
//                        .contentType(MediaType.APPLICATION_JSON)
//                        .content(objectMapper.writeValueAsString(registerDto)))
//                .andExpect(status().isBadRequest());
//    }
//
//    @Test
//    public void authenticateUser_WithValidCredentials_ShouldReturnJwtResponse() throws Exception {
//        // Сначала регистрируем пользователя, чтобы он был в БД
//        registerUser_WithValidData_ShouldReturnSuccessMessage();
//
//        // Теперь пытаемся войти
//        mockMvc.perform(post("/api/auth/login")
//                        .contentType(MediaType.APPLICATION_JSON)
//                        .content("{\"username\": \"testuser\", \"password\": \"password123\"}"))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.token", notNullValue()))
//                .andExpect(jsonPath("$.username", is("testuser")))
//                .andExpect(jsonPath("$.roles[0]", is("ROLE_RESIDENT")));
//    }
}