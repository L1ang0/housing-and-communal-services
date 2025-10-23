package ed.jkhapp.controller;

import ed.jkhapp.dto.JwtResponseDto;
import ed.jkhapp.dto.LoginRequestDto;
import ed.jkhapp.dto.RegisterRequestDto;
import ed.jkhapp.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600, allowCredentials = "true")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signin")
    public ResponseEntity<JwtResponseDto> authenticateUser(@RequestBody LoginRequestDto loginRequest) {
        JwtResponseDto jwtResponse = authService.login(loginRequest);
        return ResponseEntity.ok(jwtResponse);
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequestDto registerRequest) {
        authService.register(registerRequest);
        return ResponseEntity.ok("User registered successfully!");
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> payload) {
        authService.createPasswordResetTokenForUser(payload.get("email"));
        return ResponseEntity.ok(Map.of("message", "Если пользователь с таким email существует, на него будет отправлена ссылка для сброса пароля."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> payload) {
        authService.resetPassword(payload.get("token"), payload.get("newPassword"));
        return ResponseEntity.ok(Map.of("message", "Пароль успешно изменен."));
    }
}