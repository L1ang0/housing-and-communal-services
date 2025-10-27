package ed.jkhapp.controller;

import ed.jkhapp.dto.UnitRequestDto;
import ed.jkhapp.model.ResidentialUnit;
import ed.jkhapp.service.ResidentialUnitService;
import org.springframework.http.ResponseEntity;
// import org.springframework.security.access.prepost.PreAuthorize; // <-- ЭТОТ ИМПОРТ БОЛЬШЕ НЕ НУЖЕН
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/units") // Контроллер для действий пользователя с объектами
public class ResidentialUnitController {

    private final ResidentialUnitService unitService;

    public ResidentialUnitController(ResidentialUnitService unitService) {
        this.unitService = unitService;
    }

    /**
     * Эндпоинт для подачи пользователем заявки на добавление нового объекта.
     * Доступен любому аутентифицированному пользователю.
     */
    @PostMapping("/request")
    public ResponseEntity<?> requestUnit(@RequestBody UnitRequestDto dto, @AuthenticationPrincipal UserDetails userDetails) {
        unitService.requestUnitAssignment(dto, userDetails.getUsername());
        return ResponseEntity.ok("Заявка на добавление объекта отправлена на рассмотрение.");
    }

    /**
     * Эндпоинт для получения пользователем списка СВОИХ объектов.
     * Возвращает все объекты (подтвержденные, в ожидании, отклоненные), привязанные к текущему пользователю.
     * Доступен любому аутентифицированному пользователю.
     */
    @GetMapping("/my")
    public ResponseEntity<List<ResidentialUnit>> getMyUnits(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(unitService.getMyUnits(userDetails.getUsername()));
    }

    // --- ВСЕ АДМИНСКИЕ МЕТОДЫ УДАЛЕНЫ ---
    // @GetMapping("/pending") ...
    // @PostMapping("/{unitId}/approve") ...
    // @PostMapping("/{unitId}/reject") ...
}