package ed.jkhapp.controller;

import ed.jkhapp.dto.*;
import ed.jkhapp.service.PropertyService;
import ed.jkhapp.service.TariffService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')") // Вся функциональность в этом контроллере только для админов
public class AdminController {

    private final PropertyService propertyService;
    private final TariffService tariffService;

    public AdminController(PropertyService propertyService, TariffService tariffService) {
        this.propertyService = propertyService;
        this.tariffService = tariffService;
    }

    // --- Управление Услугами и Тарифами ---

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

    @PostMapping("/units")
    public ResponseEntity<ResidentialUnitDto> createResidentialUnit(@RequestBody ResidentialUnitDto unitDto) {
        return new ResponseEntity<>(propertyService.createUnit(unitDto), HttpStatus.CREATED);
    }

    @PostMapping("/units/{unitId}/accounts")
    public ResponseEntity<AccountDto> createAccount(@PathVariable Long unitId, @RequestBody AccountDto accountDto) {
        return new ResponseEntity<>(propertyService.createAccountForUnit(unitId, accountDto), HttpStatus.CREATED);
    }
}
