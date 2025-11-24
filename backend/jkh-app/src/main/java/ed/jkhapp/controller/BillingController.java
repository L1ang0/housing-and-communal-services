package ed.jkhapp.controller;

import ed.jkhapp.dto.ServiceTypeDto;
import ed.jkhapp.dto.TariffDto;
import ed.jkhapp.service.BillingService;
import org.springframework.http.ResponseEntity;
import ed.jkhapp.service.InvoiceService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/billing")
public class BillingController {

    private final BillingService billingService;
    private final InvoiceService invoiceService;

    public BillingController(BillingService billingService, InvoiceService invoiceService) {
        this.billingService = billingService;
        this.invoiceService = invoiceService;
    }

    @GetMapping("/services")
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<ServiceTypeDto>> getAllServiceTypes() {
        return ResponseEntity.ok(billingService.getAllServiceTypes());
    }

    @PostMapping("/services")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ServiceTypeDto> createServiceType(@RequestBody ServiceTypeDto dto) {
        return ResponseEntity.ok(billingService.createServiceType(dto));
    }

    @GetMapping("/services/{serviceId}/tariffs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<TariffDto>> getTariffsForService(@PathVariable Long serviceId) {
        return ResponseEntity.ok(billingService.getTariffsForService(serviceId));
    }

    @PostMapping("/tariffs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TariffDto> createTariff(@RequestBody TariffDto dto) {
        return ResponseEntity.ok(billingService.createTariff(dto));
    }

    @PutMapping("/services/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ServiceTypeDto> updateServiceType(@PathVariable Long id, @RequestBody ServiceTypeDto dto) {
        return ResponseEntity.ok(billingService.updateServiceType(id, dto));
    }

    @DeleteMapping("/services/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteServiceType(@PathVariable Long id) {
        billingService.deleteServiceType(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/tariffs/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TariffDto> updateTariff(@PathVariable Long id, @RequestBody TariffDto dto) {
        return ResponseEntity.ok(billingService.updateTariff(id, dto));
    }

    @DeleteMapping("/tariffs/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteTariff(@PathVariable Long id) {
        billingService.deleteTariff(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/invoices/generate-monthly")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> generateMonthlyInvoicesForAllAccounts() {
        invoiceService.generateMonthlyInvoices();
        return ResponseEntity.ok(Map.of("message", "Процесс генерации квитанций за прошлый месяц успешно запущен."));
    }
}