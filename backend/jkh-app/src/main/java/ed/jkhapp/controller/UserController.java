package ed.jkhapp.controller;

import ed.jkhapp.dto.MessageResponseDto;
import ed.jkhapp.dto.UserDto;
import ed.jkhapp.dto.UserUpdateDto;
import ed.jkhapp.model.enums.ERole;
import ed.jkhapp.service.UserDetailsImpl;
import ed.jkhapp.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Set;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600)
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUserProfile(@AuthenticationPrincipal UserDetails userDetails) {
        UserDto userDto = userService.getUserByUsername(userDetails.getUsername());
        return ResponseEntity.ok(userDto);
    }

    @GetMapping("/{id}")
// --- ИЗМЕНИТЕ ЭТУ СТРОКУ ---
    @PreAuthorize(value = "hasRole('ADMIN') or @userServiceImpl.isCurrentUser(authentication, #id)")
    public ResponseEntity<UserDto> getUserById(@PathVariable Long id) {
        UserDto userDto = userService.getUserById(id);
        return ResponseEntity.ok(userDto);
    }

    @PutMapping("/me")
    public ResponseEntity<UserDto> updateCurrentUserProfile(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestBody UserUpdateDto userUpdateDto) {

        UserDto updatedUser = userService.updateUser(userDetails.getId(), userUpdateDto);
        return ResponseEntity.ok(updatedUser);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        List<UserDto> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @PutMapping("/{id}/roles")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDto> updateUserRoles(@PathVariable Long id, @RequestBody Set<String> roles) {
        UserDto updatedUser = userService.updateUserRoles(id, roles);
        return ResponseEntity.ok(updatedUser);
    }

//    @PostMapping("/{id}/grant-admin")
//    @PreAuthorize("hasRole('ADMIN')")
//    public ResponseEntity<?> grantAdminRole(@PathVariable Long id) {
//        userService.changeUserRole(id, ERole.ROLE_ADMIN, true);
//        return ResponseEntity.ok(new MessageResponseDto("Admin role granted."));
//    }
//
//    @PostMapping("/{id}/revoke-admin")
//    @PreAuthorize("hasRole('ADMIN')")
//    public ResponseEntity<?> revokeAdminRole(@PathVariable Long id) {
//        userService.changeUserRole(id, ERole.ROLE_ADMIN, false);
//        return ResponseEntity.ok(new MessageResponseDto("Admin role revoked."));
//    }

    @PutMapping("/{id}/enable") // <-- Убедитесь, что это PUT
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> enableUser(@PathVariable Long id) {
        userService.setUserEnabled(id, true);
        return ResponseEntity.ok(new MessageResponseDto("User enabled successfully!"));
    }

    @PutMapping("/{id}/disable") // <-- Убедитесь, что это PUT
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> disableUser(@PathVariable Long id) {
        userService.setUserEnabled(id, false);
        return ResponseEntity.ok(new MessageResponseDto("User disabled successfully!"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(new MessageResponseDto("User deleted successfully!"));
    }

    @PostMapping("/me/avatar")
    public ResponseEntity<?> uploadAvatar(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                          @RequestParam("file") MultipartFile file) {
        String avatarUrl = userService.updateUserAvatar(userDetails.getId(), file);
        return ResponseEntity.ok(Map.of("avatarUrl", avatarUrl));
    }

    @DeleteMapping("/me/avatar")
    public ResponseEntity<?> deleteAvatar(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        userService.deleteUserAvatar(userDetails.getId());
        return ResponseEntity.ok(new MessageResponseDto("Avatar deleted successfully."));
    }
}