package ed.jkhapp.controller;

import ed.jkhapp.dto.CreateMeterDto;
import ed.jkhapp.dto.MeterDto;
import ed.jkhapp.dto.UpdateMeterDto;
import ed.jkhapp.service.MeterService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/meters")
public class MeterController {

    private final MeterService meterService;

    public MeterController(MeterService meterService) {
        this.meterService = meterService;
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RESIDENT')")
    public ResponseEntity<List<MeterDto>> getMyMeters(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(meterService.getMetersForUser(userDetails.getUsername()));
    }

    @PostMapping("/{meterId}/readings")
    @PreAuthorize("hasRole('RESIDENT')")
    public ResponseEntity<Void> submitReading(@PathVariable Long meterId, @RequestBody Map<String, BigDecimal> payload, @AuthenticationPrincipal UserDetails userDetails) {
        meterService.submitReading(meterId, payload.get("value"), userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<MeterDto>> getAllMeters() {
        return ResponseEntity.ok(meterService.getAllMeters());
    }

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<MeterDto> createMeter(@RequestBody CreateMeterDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(meterService.createMeter(dto));
    }

    @PutMapping("/{meterId}")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<MeterDto> updateMeter(@PathVariable Long meterId, @RequestBody UpdateMeterDto dto) {
        return ResponseEntity.ok(meterService.updateMeter(meterId, dto));
    }

    @DeleteMapping("/{meterId}")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<Void> deleteMeter(@PathVariable Long meterId) {
        meterService.deleteMeter(meterId);
        return ResponseEntity.noContent().build();
    }
}
