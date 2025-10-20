package ed.jkhapp.service;

import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.ArgumentMatchers.any;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

//    @Mock
//    private UserRepository userRepository;
//
//    @Mock
//    private RoleRepository roleRepository;
//
//    @Mock
//    private PasswordEncoder passwordEncoder;
//
//    @InjectMocks
//    private AuthService authService;
//
//    @Test
//    public void register_WhenUsernameIsUnique_ShouldSaveUser() {
//        // Arrange
//        RegisterRequestDto registerDto = new RegisterRequestDto();
//        registerDto.setUsername("newUser");
//        registerDto.setEmail("new@email.com");
//        registerDto.setPassword("password123");
//
//        when(userRepository.existsByUsername("newUser")).thenReturn(false);
//        when(userRepository.existsByEmail("new@email.com")).thenReturn(false);
//        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
//        when(roleRepository.findByName(ERole.ROLE_RESIDENT)).thenReturn(Optional.of(new Role(1, ERole.ROLE_RESIDENT)));
//        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
//
//        // Act
//        User result = authService.register(registerDto);
//
//        // Assert
//        assertNotNull(result);
//        assertEquals("newUser", result.getUsername());
//        assertEquals("encodedPassword", result.getPassword());
//        assertTrue(result.getRoles().stream().anyMatch(role -> role.getName() == ERole.ROLE_RESIDENT));
//    }
//
//    @Test
//    public void register_WhenUsernameIsTaken_ShouldThrowBadRequestException() {
//        // Arrange
//        RegisterRequestDto registerDto = new RegisterRequestDto();
//        registerDto.setUsername("existingUser");
//
//        when(userRepository.existsByUsername("existingUser")).thenReturn(true);
//
//        // Act & Assert
//        assertThrows(BadRequestException.class, () -> {
//            authService.register(registerDto);
//        });
//    }
}
