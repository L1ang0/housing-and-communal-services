package ed.jkhapp.controller;

import com.stripe.exception.StripeException;
import ed.jkhapp.dto.InvoiceDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.Invoice;
import ed.jkhapp.repository.InvoiceRepository;
import ed.jkhapp.service.InvoiceService;
import ed.jkhapp.service.PaymentService;
import ed.jkhapp.service.PdfGenerationService;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import ed.jkhapp.service.UserDetailsImpl;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/invoices")
public class InvoiceController {

    private final InvoiceService invoiceService;
    private final PaymentService paymentService;
    private final PdfGenerationService pdfGenerationService;
    private final InvoiceRepository invoiceRepository;

    public InvoiceController(InvoiceService invoiceService, PaymentService paymentService, PdfGenerationService
            pdfGenerationService, InvoiceRepository invoiceRepository) {
        this.invoiceService = invoiceService;
        this.paymentService = paymentService;
        this.pdfGenerationService = pdfGenerationService;
        this.invoiceRepository = invoiceRepository;
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RESIDENT')")
    public ResponseEntity<List<InvoiceDto>> getMyInvoices(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(invoiceService.getInvoicesForUser(userDetails.getUsername()));
    }

    @PostMapping("/{invoiceId}/create-payment-intent")
    @PreAuthorize("hasRole('RESIDENT')")
    public ResponseEntity<Map<String, String>> createPaymentIntent(@PathVariable Long invoiceId) throws StripeException {
        return ResponseEntity.ok(paymentService.createPaymentIntent(invoiceId));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<InvoiceDto>> getAllInvoices() {
        return ResponseEntity.ok(invoiceService.getAllInvoices());
    }

    @GetMapping(value = "/{invoiceId}/download", produces = MediaType.APPLICATION_PDF_VALUE)
    @PreAuthorize("hasAnyRole('RESIDENT', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<InputStreamResource> downloadInvoice(@PathVariable Long invoiceId, Authentication authentication) throws IOException, IOException {

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        Long currentUserId = userDetails.getId();

        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Квитанция не найдена"));


        Long ownerId = invoice.getPersonalAccount().getOwner().getId();

        if (!ownerId.equals(currentUserId) && !authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_EMPLOYEE"))) {

            throw new AccessDeniedException("У вас нет прав для доступа к этой квитанции.");
        }

        ByteArrayInputStream bis = pdfGenerationService.generateInvoicePdf(invoice);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=invoice-" + invoiceId + ".pdf");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(bis));
    }
}