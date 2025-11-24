package ed.jkhapp.service;

import ed.jkhapp.dto.ChangePasswordDto;
import ed.jkhapp.dto.UserDto;
import ed.jkhapp.dto.UserUpdateDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Set;

public interface UserService {
    List<UserDto> getAllUsers();
    UserDto getUserById(Long id);
    UserDto getUserByUsername(String username);
    UserDto updateUser(Long id, UserUpdateDto userUpdateDto);
    UserDto updateUserRoles(Long userId, Set<String> strRoles);
    void setUserEnabled(Long id, boolean enabled);
    void deleteUser(Long id);
    String updateUserAvatar(Long userId, MultipartFile file);
    void deleteUserAvatar(Long userId);
    void changeUserPassword(Long userId, ChangePasswordDto dto);
}
