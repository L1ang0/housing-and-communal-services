package ed.jkhapp.service;
import ed.jkhapp.dto.JwtResponseDto;
import ed.jkhapp.dto.LoginRequestDto;
import ed.jkhapp.dto.RegisterRequestDto;
import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.PasswordResetToken;
import ed.jkhapp.model.Role;
import ed.jkhapp.model.User;
import ed.jkhapp.model.enums.ERole;
import ed.jkhapp.repository.PasswordResetTokenRepository;
import ed.jkhapp.repository.RoleRepository;
import ed.jkhapp.repository.UserRepository;
import ed.jkhapp.security.JwtUtils;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final NotificationService notificationService;
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;

    public AuthService(AuthenticationManager authenticationManager, UserRepository userRepository,
                       RoleRepository roleRepository, PasswordEncoder passwordEncoder, JwtUtils jwtUtils,
                       NotificationService notificationService, EmailService emailService,
                       PasswordResetTokenRepository tokenRepository) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.notificationService = notificationService;
        this.emailService = emailService;
        this.tokenRepository = tokenRepository;

    }

    @Transactional
    public JwtResponseDto login(LoginRequestDto loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        User user = userRepository.findByUsername(userDetails.getUsername()).get();
        //notificationService.createNotification(user, "Успешный вход", "Вы вошли в систему " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm")));

        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        return new JwtResponseDto(jwt, userDetails.getId(), userDetails.getUsername(), userDetails.getEmail(), roles);
    }

    @Transactional
    public void register(RegisterRequestDto registerRequest) {
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new BadRequestException("Username is already taken!");
        }
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BadRequestException("Email is already in use!");
        }

        User user = new User();
        user.setUsername(registerRequest.getUsername());
        user.setEmail(registerRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        user.setFullName(registerRequest.getFullName());
        user.setPhone(registerRequest.getPhone());

        Set<Role> roles = new HashSet<>();
        Role userRole = roleRepository.findByName(ERole.ROLE_RESIDENT)
                .orElseThrow(() -> new RuntimeException("Role not found."));
        roles.add(userRole);
        user.setRoles(roles);

        User savedUser = userRepository.save(user);
        notificationService.createNotification(savedUser, "Добро пожаловать!", "Спасибо за регистрацию.");
    }

    @Transactional
    public void createPasswordResetTokenForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Пользователь с таким email не найден: " + email));

        // Генерируем случайный, безопасный токен
        String token = UUID.randomUUID().toString();
        PasswordResetToken myToken = new PasswordResetToken();
        myToken.setToken(token);
        myToken.setUser(user);
        myToken.setExpiryDate(LocalDateTime.now().plusHours(24)); // Токен действует 24 часа
        tokenRepository.save(myToken);

        // Формируем ссылку и отправляем email
        String resetLink = "http://localhost:3000/auth/reset-password?token=" + token;
        String message = "Здравствуйте, " + user.getFullName() + "!\n\n"
                + "Для сброса пароля для вашего аккаунта в HomeHub, пожалуйста, перейдите по ссылке ниже:\n"
                + resetLink + "\n\nЕсли вы не запрашивали сброс пароля, просто проигнорируйте это письмо.";

        emailService.sendSimpleMessage(user.getEmail(), "Сброс пароля для HomeHub", message);
    }

    // ДОБАВЬТЕ ЭТОТ НОВЫЙ МЕТОД
    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new BadRequestException("Неверный токен сброса пароля."));

        // Проверяем, не истек ли срок действия токена
        if (resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            tokenRepository.delete(resetToken);
            throw new BadRequestException("Срок действия токена истек.");
        }

        // Находим пользователя, меняем ему пароль и сохраняем
        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Удаляем использованный токен
        tokenRepository.delete(resetToken);
    }
}

