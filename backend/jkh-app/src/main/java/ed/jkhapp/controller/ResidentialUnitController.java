package ed.jkhapp.controller;

import ed.jkhapp.dto.UnitDetailsDto;
import ed.jkhapp.dto.UnitRequestDto;
import ed.jkhapp.service.ResidentialUnitService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/units")
public class ResidentialUnitController {

    private final ResidentialUnitService unitService;

    public ResidentialUnitController(ResidentialUnitService unitService) {
        this.unitService = unitService;
    }

    @PostMapping("/request")
    public ResponseEntity<?> requestUnit(@RequestBody UnitRequestDto dto, @AuthenticationPrincipal UserDetails userDetails) {
        unitService.requestUnitAssignment(dto, userDetails.getUsername());
        return ResponseEntity.ok("Заявка на добавление объекта отправлена на рассмотрение.");
    }

    @GetMapping("/my")
    public ResponseEntity<List<UnitDetailsDto>> getMyUnitsDetails(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(unitService.getMyUnitsDetails(userDetails.getUsername()));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<UnitDetailsDto>> getAllUnits() {
        return ResponseEntity.ok(unitService.adminGetAllUnits());
    }

}