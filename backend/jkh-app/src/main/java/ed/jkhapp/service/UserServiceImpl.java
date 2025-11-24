package ed.jkhapp.service;

import ed.jkhapp.dto.ChangePasswordDto;
import ed.jkhapp.dto.UserDto;
import ed.jkhapp.dto.UserUpdateDto;
import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.Role;
import ed.jkhapp.model.User;
import ed.jkhapp.model.enums.ERole;
import ed.jkhapp.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ed.jkhapp.repository.RoleRepository;
import org.springframework.web.multipart.MultipartFile;
import org.hibernate.Hibernate;
import java.util.ArrayList;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final FileStorageService fileStorageService;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository, RoleRepository roleRepository,
                           FileStorageService fileStorageService, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.fileStorageService = fileStorageService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public boolean isCurrentUser(Authentication authentication, Long id) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        return userDetails.getId().equals(id);
    }

    @Override
    @Transactional
    public String updateUserAvatar(Long userId, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String filename = fileStorageService.store(file);
        String avatarUrl = "/uploads/" + filename;

        user.setAvatarUrl(avatarUrl);
        userRepository.save(user);

        return avatarUrl;
    }

    @Override
    @Transactional
    public void deleteUserAvatar(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setAvatarUrl(null);
        userRepository.save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return mapToDto(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getUserByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));
        return mapToDto(user);
    }

    @Override
    @Transactional
    public UserDto updateUser(Long id, UserUpdateDto userUpdateDto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        user.setFullName(userUpdateDto.getFullName());
        user.setEmail(userUpdateDto.getEmail());
        user.setPhone(userUpdateDto.getPhone());

        User updatedUser = userRepository.save(user);
        return mapToDto(updatedUser);
    }

    @Override
    @Transactional
    public void deleteUser(Long id) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl currentUser = (UserDetailsImpl) authentication.getPrincipal();
        if (currentUser.getId().equals(id)) {
            throw new BadRequestException("You cannot delete your own account.");
        }

        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        if (!user.getResidentialUnits().isEmpty()) {
            throw new BadRequestException("Cannot delete user. Please reassign their residential units first.");
        }

        userRepository.deleteById(id);
    }

    @Override
    @Transactional
    public void changeUserPassword(Long userId, ChangePasswordDto dto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // 1. Проверяем, совпадает ли введенный старый пароль с тем, что в базе
        if (!passwordEncoder.matches(dto.oldPassword(), user.getPassword())) {
            throw new BadRequestException("Неверный текущий пароль.");
        }

        // 2. Проверяем, не совпадает ли новый пароль со старым
        if (passwordEncoder.matches(dto.newPassword(), user.getPassword())) {
            throw new BadRequestException("Новый пароль не должен совпадать со старым.");
        }

        // 3. Хешируем и сохраняем новый пароль
        user.setPassword(passwordEncoder.encode(dto.newPassword()));
        userRepository.save(user);
    }

//    @Override
//    @Transactional
//    public void changeUserRole(Long id, ERole roleToChange, boolean grant) {
//        User user = userRepository.findById(id)
//                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
//
//        // Находим обе роли в базе данных заранее
//        Role adminRole = roleRepository.findByName(ERole.ROLE_ADMIN)
//                .orElseThrow(() -> new RuntimeException("Error: Role 'ROLE_ADMIN' is not found."));
//        Role residentRole = roleRepository.findByName(ERole.ROLE_RESIDENT)
//                .orElseThrow(() -> new RuntimeException("Error: Role 'ROLE_RESIDENT' is not found."));
//
//        // Создаем новый, пустой набор ролей для пользователя
//        Set<Role> newRoles = new HashSet<>();
//
//        if (grant) {
//            // Если мы назначаем админа (grant=true и roleToChange=ROLE_ADMIN)
//            if (roleToChange == ERole.ROLE_ADMIN) {
//                // Кладем в новый набор только роль админа
//                newRoles.add(adminRole);
//            }
//        } else {
//            // Если мы снимаем права админа (grant=false и roleToChange=ROLE_ADMIN)
//            if (roleToChange == ERole.ROLE_ADMIN) {
//                // Проверяем, что не снимаем с себя права
//                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
//                UserDetailsImpl currentUser = (UserDetailsImpl) authentication.getPrincipal();
//                if (currentUser.getId().equals(id)) {
//                    throw new BadRequestException("You cannot revoke your own admin rights.");
//                }
//                // Кладем в новый набор только роль жильца
//                newRoles.add(residentRole);
//            }
//        }
//
//        // Полностью заменяем старый набор ролей новым
//        user.setRoles(newRoles);
//
//        userRepository.save(user);
//    }

    @Transactional
    public UserDto updateUserRoles(Long userId, Set<String> strRoles) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl currentUser = (UserDetailsImpl) authentication.getPrincipal();
        if (currentUser.getId().equals(userId)) {
            throw new BadRequestException("Admins cannot change their own roles through this endpoint.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Set<Role> roles = strRoles.stream()
                .map(roleName -> {
                    ERole eRole = ERole.valueOf(roleName);
                    return roleRepository.findByName(eRole)
                            .orElseThrow(() -> new RuntimeException("Error: Role '" + roleName + "' is not found."));
                })
                .collect(Collectors.toSet());

        user.setRoles(roles);
        User updatedUser = userRepository.save(user);

        return mapToDto(updatedUser);
    }

    @Override
    @Transactional
    public void setUserEnabled(Long id, boolean enabled) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        user.setEnabled(enabled);
        userRepository.save(user);
    }

    private UserDto mapToDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setCreatedAt(user.getCreatedAt());
        dto.setEnabled(user.isEnabled());
        dto.setAvatarUrl(user.getAvatarUrl());
        if (user.getRoles() != null) {
            dto.setRoles(user.getRoles().stream()
                    .map(role -> role.getName().name())
                    .collect(Collectors.toSet()));
        }

        if (user.getResidentialUnits() != null) {
            Hibernate.initialize(user.getResidentialUnits());
            dto.setResidentialUnits(user.getResidentialUnits());
        } else {
            dto.setResidentialUnits(new ArrayList<>());
        }

        return dto;
    }
}
