package ed.jkhapp.service;

import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.Invoice;
import ed.jkhapp.model.enums.InvoiceStatus;
import ed.jkhapp.repository.InvoiceRepository;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.Map;

@Service
public class PaymentService {
    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    @Value("${stripe.api.secret-key}")
    private String secretKey;

    private final InvoiceRepository invoiceRepository;
    private final CurrencyService currencyService;

    public PaymentService(InvoiceRepository invoiceRepository, CurrencyService currencyService) {
        this.invoiceRepository = invoiceRepository;
        this.currencyService = currencyService;
    }

    @PostConstruct
    public void init() {
        Stripe.apiKey = secretKey;
    }

    @Transactional(readOnly = true)
    public Map<String, String> createPaymentIntent(Long invoiceId) throws StripeException {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Квитанция с ID " + invoiceId + " не найдена"));

        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new BadRequestException("Эта квитанция уже оплачена.");
        }

        BigDecimal amountInByn = invoice.getTotalAmount();
        BigDecimal bynToEurRate = currencyService.getBynToEurRate();
        BigDecimal amountInEur = amountInByn.multiply(bynToEurRate).setScale(2, RoundingMode.HALF_UP);
        long amountInCents = amountInEur.multiply(BigDecimal.valueOf(100)).longValue();

        log.info("Счет ID {}: {} BYN конвертируется в {} EUR ({} центов) по курсу {}", invoiceId, amountInByn, amountInEur, amountInCents, bynToEurRate);

        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setAmount(amountInCents)
                .setCurrency("eur")
                .putMetadata("invoice_id", invoice.getId().toString())
                .putMetadata("original_byn_amount", amountInByn.toString())
                .build();

        PaymentIntent paymentIntent = PaymentIntent.create(params);

        Map<String, String> response = new HashMap<>();
        response.put("clientSecret", paymentIntent.getClientSecret());
        return response;
    }

}