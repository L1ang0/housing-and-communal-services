package ed.jkhapp.controller;

import ed.jkhapp.dto.InvoiceDto;
import ed.jkhapp.dto.MessageResponseDto;
import ed.jkhapp.service.InvoiceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600)
@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RESIDENT')")
    public ResponseEntity<List<InvoiceDto>> getMyInvoices(@AuthenticationPrincipal UserDetails userDetails) {
        List<InvoiceDto> invoices = invoiceService.getInvoicesForUser(userDetails.getUsername());
        return ResponseEntity.ok(invoices);
    }

    @PostMapping("/generate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MessageResponseDto> generateInvoices() {
        invoiceService.generateMonthlyInvoices();
        return ResponseEntity.ok(new MessageResponseDto("Monthly invoices generated successfully for all accounts."));
    }
}