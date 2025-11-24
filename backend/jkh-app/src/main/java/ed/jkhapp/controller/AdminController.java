package ed.jkhapp.controller;

import ed.jkhapp.dto.*;
import ed.jkhapp.service.ResidentialUnitService;
import ed.jkhapp.dto.PendingUnitDto;
import ed.jkhapp.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600)
@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;
    private final ResidentialUnitService unitService;

    public AdminController(ResidentialUnitService unitService, UserService userService) {
        this.unitService = unitService;
        this.userService = userService;
    }

    @GetMapping("/units/pending")
    public ResponseEntity<List<PendingUnitDto>> getPendingUnitRequests() {
        return ResponseEntity.ok(unitService.getPendingUnitRequests());
    }

    @PostMapping("/units/{unitId}/approve")
    public ResponseEntity<?> approveUnitRequest(@PathVariable Long unitId) {
        unitService.reviewUnitRequest(unitId, true);
        return ResponseEntity.ok(new MessageResponseDto("Заявка на объект одобрена."));
    }

    @PostMapping("/units/{unitId}/reject")
    public ResponseEntity<?> rejectUnitRequest(@PathVariable Long unitId) {
        unitService.reviewUnitRequest(unitId, false);
        return ResponseEntity.ok(new MessageResponseDto("Заявка на объект отклонена."));
    }

    @GetMapping("/all-users-with-units")
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<UserDto>> getUsersWithUnits() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PostMapping("/users/{userId}/units")
    public ResponseEntity<UnitDetailsDto> createUnit(@PathVariable Long userId, @RequestBody AdminUnitDto dto) {
        return ResponseEntity.ok(unitService.adminCreateUnitForUser(userId, dto));
    }

    @PutMapping("/units/{unitId}")
    public ResponseEntity<UnitDetailsDto> updateUnit(@PathVariable Long unitId, @RequestBody AdminUnitDto dto) {
        return ResponseEntity.ok(unitService.adminUpdateUnit(unitId, dto));
    }

    @DeleteMapping("/units/{unitId}")
    public ResponseEntity<?> deleteUnit(@PathVariable Long unitId) {
        unitService.adminDeleteUnit(unitId);
        return ResponseEntity.ok(new MessageResponseDto("Объект успешно удален."));
    }
}