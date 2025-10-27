package ed.jkhapp.controller;

import ed.jkhapp.dto.*;
import ed.jkhapp.model.ResidentialUnit; // <-- ДОБАВЬТЕ ЭТОТ ИМПОРТ
import ed.jkhapp.service.ResidentialUnitService; // <-- ДОБАВЬТЕ ЭТОТ ИМПОРТ
import ed.jkhapp.dto.PendingUnitDto;
import ed.jkhapp.service.TariffService;
import ed.jkhapp.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600)
@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')") // Вся функциональность в этом контроллере только для админов
public class AdminController {

    // --- ИЗМЕНЕНИЕ: ДОБАВЛЯЕМ ResidentialUnitService ---
    private final UserService userService;
    private final ResidentialUnitService unitService;
    private final TariffService tariffService;

    public AdminController(ResidentialUnitService unitService, TariffService tariffService, UserService userService) {
        this.unitService = unitService;
        this.tariffService = tariffService;
        this.userService = userService;
    }

    // --- Управление Услугами и Тарифами (остается без изменений) ---

    @PostMapping("/services")
    public ResponseEntity<ServiceDto> createService(@RequestBody ServiceDto serviceDto) {
        return new ResponseEntity<>(tariffService.createService(serviceDto), HttpStatus.CREATED);
    }

    @GetMapping("/services")
    public ResponseEntity<List<ServiceDto>> getAllServices() {
        return ResponseEntity.ok(tariffService.getAllServices());
    }

    @PostMapping("/tariffs")
    public ResponseEntity<TariffDto> createTariff(@RequestBody TariffDto tariffDto) {
        return new ResponseEntity<>(tariffService.createTariff(tariffDto), HttpStatus.CREATED);
    }

    // --- Управление Жилым Фондом ---

    // --- НОВЫЕ ЭНДПОИНТЫ ДЛЯ УПРАВЛЕНИЯ ЗАЯВКАМИ НА ОБЪЕКТЫ ---

    /**
     * Получает список всех объектов, ожидающих подтверждения.
     * @return список объектов со статусом PENDING.
     */
    @GetMapping("/units/pending")
    public ResponseEntity<List<PendingUnitDto>> getPendingUnitRequests() {
        return ResponseEntity.ok(unitService.getPendingUnitRequests());
    }

    /**
     * Одобряет заявку на добавление объекта.
     * @param unitId ID объекта недвижимости.
     * @return сообщение об успехе.
     */
    @PostMapping("/units/{unitId}/approve")
    public ResponseEntity<?> approveUnitRequest(@PathVariable Long unitId) {
        unitService.reviewUnitRequest(unitId, true);
        return ResponseEntity.ok(new MessageResponseDto("Заявка на объект одобрена."));
    }

    /**
     * Отклоняет заявку на добавление объекта.
     * @param unitId ID объекта недвижимости.
     * @return сообщение об успехе.
     */
    @PostMapping("/units/{unitId}/reject")
    public ResponseEntity<?> rejectUnitRequest(@PathVariable Long unitId) {
        unitService.reviewUnitRequest(unitId, false);
        return ResponseEntity.ok(new MessageResponseDto("Заявка на объект отклонена."));
    }

    /**
     * Получает список ВСЕХ пользователей со ВСЕМИ их объектами.
     */
    @GetMapping("/all-users-with-units")
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<UserDto>> getUsersWithUnits() {
        // Мы можем использовать существующий метод из UserService
        return ResponseEntity.ok(userService.getAllUsers());
    }

    /**
     * Создает новый объект и привязывает его к пользователю.
     */
    @PostMapping("/users/{userId}/units")
    public ResponseEntity<ResidentialUnit> createUnit(@PathVariable Long userId, @RequestBody AdminUnitDto dto) {
        return ResponseEntity.ok(unitService.adminCreateUnitForUser(userId, dto));
    }

    /**
     * Обновляет данные существующего объекта.
     */
    @PutMapping("/units/{unitId}")
    public ResponseEntity<ResidentialUnit> updateUnit(@PathVariable Long unitId, @RequestBody AdminUnitDto dto) {
        return ResponseEntity.ok(unitService.adminUpdateUnit(unitId, dto));
    }

    /**
     * Удаляет объект.
     */
    @DeleteMapping("/units/{unitId}")
    public ResponseEntity<?> deleteUnit(@PathVariable Long unitId) {
        unitService.adminDeleteUnit(unitId);
        return ResponseEntity.ok(new MessageResponseDto("Объект успешно удален."));
    }
}