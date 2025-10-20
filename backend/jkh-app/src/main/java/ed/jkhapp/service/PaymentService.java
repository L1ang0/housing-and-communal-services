package ed.jkhapp.service;


import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.Account;
import ed.jkhapp.model.Invoice;
import ed.jkhapp.model.Payment;
import ed.jkhapp.model.enums.InvoiceStatus;
import ed.jkhapp.model.enums.PaymentMethod;
import ed.jkhapp.repository.AccountRepository;
import ed.jkhapp.repository.InvoiceRepository;
import ed.jkhapp.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final AccountRepository accountRepository;

    public PaymentService(PaymentRepository paymentRepository, InvoiceRepository invoiceRepository, AccountRepository accountRepository) {
        this.paymentRepository = paymentRepository;
        this.invoiceRepository = invoiceRepository;
        this.accountRepository = accountRepository;
    }

    @Transactional
    public void processPayment(Long invoiceId, BigDecimal amount) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with id: " + invoiceId));

        if (invoice.getStatus() == InvoiceStatus.Оплачена) {
            throw new BadRequestException("Invoice is already paid.");
        }

        // Создаем и сохраняем платеж
        Payment payment = new Payment();
        payment.setInvoice(invoice);
        payment.setAmount(amount);
        payment.setPaymentMethod(PaymentMethod.Онлайн); // По умолчанию
        paymentRepository.save(payment);

        // Обновляем статус квитанции
        // В реальной жизни логика может быть сложнее (частичная оплата и т.д.)
        if (amount.compareTo(invoice.getTotalAmount()) >= 0) {
            invoice.setStatus(InvoiceStatus.Оплачена);
            invoiceRepository.save(invoice);
        }

        // Обновляем баланс лицевого счета
        Account account = invoice.getAccount();
        account.setBalance(account.getBalance().subtract(amount));
        accountRepository.save(account);
    }
}