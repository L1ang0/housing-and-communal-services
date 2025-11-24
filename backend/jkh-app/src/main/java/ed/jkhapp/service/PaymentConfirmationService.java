package ed.jkhapp.service;

import com.stripe.model.PaymentIntent;
import ed.jkhapp.model.Invoice;
import ed.jkhapp.model.Payment;
import ed.jkhapp.model.PersonalAccount;
import ed.jkhapp.model.enums.InvoiceStatus;
import ed.jkhapp.model.enums.PaymentMethod;
import ed.jkhapp.repository.InvoiceRepository;
import ed.jkhapp.repository.PaymentRepository;
import ed.jkhapp.repository.PersonalAccountRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentConfirmationService {
    private static final Logger log = LoggerFactory.getLogger(PaymentConfirmationService.class);

    private final InvoiceRepository invoiceRepository;
    private final PersonalAccountRepository personalAccountRepository;
    private final PaymentRepository paymentRepository;

    public PaymentConfirmationService(InvoiceRepository invoiceRepository, PersonalAccountRepository personalAccountRepository, PaymentRepository paymentRepository) {
        this.invoiceRepository = invoiceRepository;
        this.personalAccountRepository = personalAccountRepository;
        this.paymentRepository = paymentRepository;
    }

    @Transactional
    public void handlePaymentSucceeded(PaymentIntent paymentIntent) {
        String invoiceIdStr = paymentIntent.getMetadata().get("invoice_id");
        if (invoiceIdStr == null) { log.error("..."); return; }

        Long invoiceId = Long.parseLong(invoiceIdStr);
        Invoice invoice = invoiceRepository.findById(invoiceId).orElse(null);

        if (invoice == null || invoice.getStatus() == InvoiceStatus.PAID) {
            log.warn("Webhook ignored for non-existent or already paid invoice ID: {}", invoiceId);
            return;
        }

        // 1. Меняем статус квитанции
        invoice.setStatus(InvoiceStatus.PAID);
        invoiceRepository.save(invoice);
        log.info("Invoice ID: {} successfully marked as PAID.", invoiceId);

        // 2. Обновляем баланс лицевого счета
        PersonalAccount account = invoice.getPersonalAccount();
        account.setBalance(account.getBalance().add(invoice.getTotalAmount()));
        personalAccountRepository.save(account);
        log.info("Balance updated for account {}.", account.getAccountNumber());

        // --- 3. СОЗДАЕМ И СОХРАНЯЕМ ЗАПИСЬ О ПЛАТЕЖЕ ---
        Payment payment = new Payment();
        payment.setInvoice(invoice);
        payment.setAmount(invoice.getTotalAmount());
        payment.setPaymentMethod(PaymentMethod.Онлайн);
        payment.setStripePaymentIntentId(paymentIntent.getId());

        paymentRepository.save(payment);
        log.info("✅ Payment record saved with Stripe PaymentIntent ID: {}", paymentIntent.getId());
    }
}