package ed.jkhapp.service;

import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.PersonalAccount;
import ed.jkhapp.model.Invoice;
import ed.jkhapp.model.Payment;
import ed.jkhapp.model.enums.InvoiceStatus;
import ed.jkhapp.model.enums.PaymentMethod; // Вам нужно создать этот Enum
import ed.jkhapp.repository.PersonalAccountRepository;
import ed.jkhapp.repository.InvoiceRepository;
import ed.jkhapp.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final PersonalAccountRepository personalAccountRepository;

    public PaymentService(PaymentRepository paymentRepository, InvoiceRepository invoiceRepository, PersonalAccountRepository personalAccountRepository) {
        this.paymentRepository = paymentRepository;
        this.invoiceRepository = invoiceRepository;
        this.personalAccountRepository = personalAccountRepository;
    }

    @Transactional
    public void processPayment(Long invoiceId, BigDecimal amount) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Квитанция с ID " + invoiceId + " не найдена"));

        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new BadRequestException("Эта квитанция уже оплачена.");
        }

        // Создаем и сохраняем платеж (предполагая, что у вас есть сущность Payment)
        Payment payment = new Payment();
        // payment.setInvoice(invoice);
        payment.setAmount(amount);
        // payment.setPaymentMethod(PaymentMethod.ONLINE); // Пример
        paymentRepository.save(payment);

        // Обновляем статус квитанции.
        // Здесь можно добавить логику частичной оплаты.
        if (amount.compareTo(invoice.getTotalAmount()) >= 0) {
            invoice.setStatus(InvoiceStatus.PAID);
            invoiceRepository.save(invoice);
        }

        // Обновляем баланс лицевого счета
        PersonalAccount account = invoice.getPersonalAccount();
        // При оплате баланс увеличивается (долг уменьшается)
        account.setBalance(account.getBalance().add(amount));
        personalAccountRepository.save(account);
    }
}