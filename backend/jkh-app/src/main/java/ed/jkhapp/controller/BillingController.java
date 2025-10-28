package ed.jkhapp.controller;

import ed.jkhapp.dto.ServiceTypeDto;
import ed.jkhapp.dto.TariffDto;
import ed.jkhapp.service.BillingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/billing") // Без /api, по нашей договоренности
@PreAuthorize("hasRole('ADMIN')")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    // --- Эндпоинты для Услуг ---

    @GetMapping("/services")
    public ResponseEntity<List<ServiceTypeDto>> getAllServiceTypes() {
        return ResponseEntity.ok(billingService.getAllServiceTypes());
    }

    @PostMapping("/services")
    public ResponseEntity<ServiceTypeDto> createServiceType(@RequestBody ServiceTypeDto dto) {
        return ResponseEntity.ok(billingService.createServiceType(dto));
    }

    // --- Эндпоинты для Тарифов ---

    @GetMapping("/services/{serviceId}/tariffs")
    public ResponseEntity<List<TariffDto>> getTariffsForService(@PathVariable Long serviceId) {
        return ResponseEntity.ok(billingService.getTariffsForService(serviceId));
    }

    @PostMapping("/tariffs")
    public ResponseEntity<TariffDto> createTariff(@RequestBody TariffDto dto) {
        return ResponseEntity.ok(billingService.createTariff(dto));
    }

    // --- НОВЫЙ ЭНДПОИНТ: Обновление услуги ---
    @PutMapping("/services/{id}")
    public ResponseEntity<ServiceTypeDto> updateServiceType(@PathVariable Long id, @RequestBody ServiceTypeDto dto) {
        return ResponseEntity.ok(billingService.updateServiceType(id, dto));
    }

    // --- НОВЫЙ ЭНДПОИНТ: Удаление услуги ---
    @DeleteMapping("/services/{id}")
    public ResponseEntity<Void> deleteServiceType(@PathVariable Long id) {
        billingService.deleteServiceType(id);
        return ResponseEntity.noContent().build(); // 204 No Content - стандартный ответ на успешное удаление
    }

    // --- НОВЫЙ ЭНДПОИНТ: Обновление тарифа ---
    @PutMapping("/tariffs/{id}")
    public ResponseEntity<TariffDto> updateTariff(@PathVariable Long id, @RequestBody TariffDto dto) {
        return ResponseEntity.ok(billingService.updateTariff(id, dto));
    }

    // --- НОВЫЙ ЭНДПОИНТ: Удаление тарифа ---
    @DeleteMapping("/tariffs/{id}")
    public ResponseEntity<Void> deleteTariff(@PathVariable Long id) {
        billingService.deleteTariff(id);
        return ResponseEntity.noContent().build();
    }
}