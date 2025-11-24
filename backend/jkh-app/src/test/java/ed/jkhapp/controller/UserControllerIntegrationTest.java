package ed.jkhapp.controller;

import ed.jkhapp.model.Role;
import ed.jkhapp.model.User;
import ed.jkhapp.model.enums.ERole;
import ed.jkhapp.repository.RoleRepository;
import ed.jkhapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import java.util.Set;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class UserControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @BeforeEach
    void setUpDatabase() {
        userRepository.deleteAll();
        roleRepository.deleteAll();

        Role residentRole = new Role();
        residentRole.setName(ERole.ROLE_RESIDENT);
        roleRepository.save(residentRole);

        Role adminRole = new Role();
        adminRole.setName(ERole.ROLE_ADMIN);
        roleRepository.save(adminRole);

        User residentUser = new User();
        residentUser.setUsername("testresident");
        residentUser.setPassword("password");
        residentUser.setFullName("Тестовый Жилец");
        residentUser.setEmail("resident@test.com");
        residentUser.setRoles(Set.of(residentRole));
        userRepository.save(residentUser);

        User adminUser = new User();
        adminUser.setUsername("testadmin");
        adminUser.setPassword("password");
        adminUser.setFullName("Тестовый Админ");
        adminUser.setEmail("admin@test.com");
        adminUser.setRoles(Set.of(adminRole));
        userRepository.save(adminUser);
    }

    @Test
    @DisplayName("1. /me | Успешное получение своих данных авторизованным пользователем")
    @WithMockUser(username = "testresident", roles = {"RESIDENT"})
    void whenGetMe_asAuthenticatedUser_thenReturnsUserData() throws Exception {
        mockMvc.perform(get("/api/users/me")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("testresident"))
                .andExpect(jsonPath("$.fullName").value("Тестовый Жилец"));
    }

    @Test
    @DisplayName("2. /me | Ошибка при получении своих данных без авторизации")
    void whenGetMe_asUnauthenticatedUser_thenReturns401() throws Exception {
        mockMvc.perform(get("/api/users/me")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("3. / | [ADMIN] Успешное получение списка всех пользователей")
    @WithMockUser(username = "testadmin", roles = {"ADMIN"})
    void whenGetAllUsers_asAdmin_thenReturnsListOfUsers() throws Exception {
        mockMvc.perform(get("/api/users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].username").exists())
                .andExpect(jsonPath("$[1].username").exists());
    }

    @Test
    @DisplayName("4. / | [RESIDENT] Ошибка 403 при попытке получить список всех пользователей")
    @WithMockUser(username = "testresident", roles = {"RESIDENT"})
    void whenGetAllUsers_asResident_thenReturns403() throws Exception {
        mockMvc.perform(get("/api/users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden()); // Ожидаем статус 403 Forbidden (Доступ запрещен)
    }

    @Test
    @DisplayName("5. / | [UNAUTHENTICATED] Ошибка 401 при попытке получить список всех пользователей")
    void whenGetAllUsers_asUnauthenticated_thenReturns401() throws Exception {
        mockMvc.perform(get("/api/users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized()); // Ожидаем статус 401 Unauthorized
    }
}