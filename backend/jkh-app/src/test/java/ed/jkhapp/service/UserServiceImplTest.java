package ed.jkhapp.service;

import ed.jkhapp.dto.ChangePasswordDto;
import ed.jkhapp.dto.UserDto;
import ed.jkhapp.dto.UserUpdateDto;
import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.User;
import ed.jkhapp.repository.RoleRepository;
import ed.jkhapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserServiceImpl userService;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setFullName("Тестовый Пользователь");
        testUser.setEmail("test@example.com");
        testUser.setPassword("hashedOldPassword");
        testUser.setEnabled(true);
    }

    @Test
    @DisplayName("1. Успешное получение всех пользователей")
    void getAllUsers_ShouldReturnListOfUserDtos() {
        when(userRepository.findAll()).thenReturn(List.of(testUser));
        List<UserDto> users = userService.getAllUsers();
        assertFalse(users.isEmpty());
        assertEquals(1, users.size());
        assertEquals("testuser", users.get(0).getUsername());
        verify(userRepository).findAll();
    }

    @Test
    @DisplayName("2. Получение пустого списка, если пользователей нет")
    void getAllUsers_WhenNoUsers_ShouldReturnEmptyList() {
        when(userRepository.findAll()).thenReturn(Collections.emptyList());
        List<UserDto> users = userService.getAllUsers();
        assertNotNull(users);
        assertTrue(users.isEmpty());
        verify(userRepository).findAll();
    }

    @Test
    @DisplayName("3. Успешное получение пользователя по ID")
    void getUserById_WhenUserExists_ShouldReturnUserDto() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        UserDto foundUser = userService.getUserById(1L);
        assertNotNull(foundUser);
        assertEquals(testUser.getUsername(), foundUser.getUsername());
        verify(userRepository).findById(1L);
    }

    @Test
    @DisplayName("4. Ошибка при получении пользователя по несуществующему ID")
    void getUserById_WhenUserNotExists_ShouldThrowException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> {
            userService.getUserById(99L);
        });
        verify(userRepository).findById(99L);
    }

    @Test
    @DisplayName("5. Успешное обновление данных пользователя")
    void updateUser_WhenUserExists_ShouldUpdateAndReturnDto() {
        UserUpdateDto updateDto = new UserUpdateDto();
        updateDto.setFullName("Новое Имя");
        updateDto.setEmail("new@email.com");
        updateDto.setPhone("12345");
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        UserDto updatedUser = userService.updateUser(1L, updateDto);
        assertEquals("Новое Имя", updatedUser.getFullName());
        assertEquals("new@email.com", updatedUser.getEmail());
        verify(userRepository).save(any(User.class));
    }

    @Test
    @DisplayName("6. Успешная блокировка пользователя")
    void setUserEnabled_ToFalse_ShouldDisableUser() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        userService.setUserEnabled(1L, false);
        assertFalse(testUser.isEnabled());
        verify(userRepository).save(testUser);
    }

    @Test
    @DisplayName("7. Успешная разблокировка пользователя")
    void setUserEnabled_ToTrue_ShouldEnableUser() {
        testUser.setEnabled(false); // Pre-condition
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        userService.setUserEnabled(1L, true);
        assertTrue(testUser.isEnabled());
        verify(userRepository).save(testUser);
    }

    @Test
    @DisplayName("8. Успешное удаление аватара пользователя")
    void deleteUserAvatar_ShouldSetAvatarUrlToNull() {
        testUser.setAvatarUrl("/uploads/some-avatar.jpg");
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        userService.deleteUserAvatar(1L);

        assertNull(testUser.getAvatarUrl());
        verify(userRepository).save(testUser);
    }

    @Test
    @DisplayName("9. Успешная смена пароля")
    void changeUserPassword_WhenOldPasswordIsCorrect_ShouldChangePassword() {

        ChangePasswordDto passwordDto = new ChangePasswordDto("oldPassword123", "newPassword456");

        when(passwordEncoder.matches("oldPassword123", "hashedOldPassword")).thenReturn(true);

        when(passwordEncoder.matches("newPassword456", "hashedOldPassword")).thenReturn(false);

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        assertDoesNotThrow(() -> {
            userService.changeUserPassword(1L, passwordDto);
        });

        verify(passwordEncoder).encode("newPassword456");

        verify(userRepository).save(testUser);
    }

    @Test
    @DisplayName("10. Ошибка при смене пароля с неверным старым паролем")
    void changeUserPassword_WhenOldPasswordIsIncorrect_ShouldThrowException() {

        ChangePasswordDto passwordDto = new ChangePasswordDto("wrongOldPassword", "newPassword456");

        when(passwordEncoder.matches("wrongOldPassword", "hashedOldPassword")).thenReturn(false);
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        BadRequestException exception = assertThrows(BadRequestException.class, () -> {
            userService.changeUserPassword(1L, passwordDto);
        });

        assertEquals("Неверный текущий пароль.", exception.getMessage());

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("11. Ошибка при смене пароля на такой же, как старый")
    void changeUserPassword_WhenNewPasswordIsSameAsOld_ShouldThrowException() {
        ChangePasswordDto passwordDto = new ChangePasswordDto("oldPassword123", "oldPassword123");
        when(passwordEncoder.matches("oldPassword123", "hashedOldPassword")).thenReturn(true);
        when(passwordEncoder.matches("oldPassword123", "hashedOldPassword")).thenReturn(true);
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        BadRequestException exception = assertThrows(BadRequestException.class, () -> {
            userService.changeUserPassword(1L, passwordDto);
        });

        assertEquals("Новый пароль не должен совпадать со старым.", exception.getMessage());
        verify(userRepository, never()).save(any(User.class));
    }
}
