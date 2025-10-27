package ed.jkhapp.service;

import ed.jkhapp.dto.InvoiceDetailDto;
import ed.jkhapp.dto.InvoiceDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.*;
import ed.jkhapp.model.enums.InvoiceStatus;
import ed.jkhapp.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final AccountRepository accountRepository;
    private final ServiceRepository serviceRepository;
    private final TariffRepository tariffRepository;
    private final UserRepository userRepository;

    public InvoiceService(InvoiceRepository invoiceRepository, AccountRepository accountRepository,
                          ServiceRepository serviceRepository, TariffRepository tariffRepository,
                          UserRepository userRepository) {
        this.invoiceRepository = invoiceRepository;
        this.accountRepository = accountRepository;
        this.serviceRepository = serviceRepository;
        this.tariffRepository = tariffRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<InvoiceDto> getInvoicesForUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Account> userAccounts = accountRepository.findByOwnerId(user.getId());
        List<Invoice> invoices = new ArrayList<>();
        for (Account account : userAccounts) {
            invoices.addAll(invoiceRepository.findByAccount_IdOrderByPeriodStartDesc(account.getId()));
        }

        return invoices.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    /**
     * Генерирует ежемесячные квитанции для ВСЕХ лицевых счетов в системе.
     * В реальном приложении этот метод будет вызываться по расписанию (e.g., @Scheduled).
     */
    @Transactional
    public void generateMonthlyInvoices() {
        List<Account> allAccounts = accountRepository.findAll();
        List<ed.jkhapp.model.Service> allServices = serviceRepository.findAll();
        LocalDate today = LocalDate.now();
        LocalDate periodStart = today.withDayOfMonth(1).minusMonths(1);
        LocalDate periodEnd = periodStart.withDayOfMonth(periodStart.lengthOfMonth());

        for (Account account : allAccounts) {
            Invoice invoice = new Invoice();
            invoice.setAccount(account);
            invoice.setPeriodStart(periodStart);
            invoice.setPeriodEnd(periodEnd);
            invoice.setStatus(InvoiceStatus.Выставлена);

            List<InvoiceDetail> details = new ArrayList<>();
            BigDecimal totalAmount = BigDecimal.ZERO;

            for (ed.jkhapp.model.Service service : allServices) {
                // Находим активный тариф для услуги на расчетный период
                Tariff activeTariff = tariffRepository.findActiveTariffForService(service.getId(), periodStart)
                        .orElse(null);

                if (activeTariff != null) {
                    // !!! ВАЖНО: Симуляция потребления. В реальной системе эти данные
                    // будут поступать из системы учета (счетчики, нормативы).
                    BigDecimal consumption = simulateConsumption(service, account.getResidentialUnit());
                    BigDecimal amount = consumption.multiply(activeTariff.getPricePerUnit()).setScale(2, RoundingMode.HALF_UP);

                    InvoiceDetail detail = new InvoiceDetail();
                    detail.setInvoice(invoice);
                    detail.setService(service);
                    detail.setConsumption(consumption);
                    detail.setAmount(amount);
                    details.add(detail);

                    totalAmount = totalAmount.add(amount);
                }
            }
            invoice.setDetails(details);
            invoice.setTotalAmount(totalAmount);
            invoiceRepository.save(invoice);
        }
    }

    private BigDecimal simulateConsumption(ed.jkhapp.model.Service service, ResidentialUnit unit) {
        Random random = new Random();
        // Простая логика симуляции
        if (service.getUnitOfMeasurement().equalsIgnoreCase("кв.м.")) {
            //return unit.getArea(); // Потребление по площади
        } else if (service.getUnitOfMeasurement().equalsIgnoreCase("куб.м.")) {
            return BigDecimal.valueOf(5 + random.nextInt(10)); // Случайное потребление воды/газа
        } else if (service.getUnitOfMeasurement().equalsIgnoreCase("кВт·ч")) {
            return BigDecimal.valueOf(100 + random.nextInt(150)); // Случайное потребление электричества
        }
        return BigDecimal.ONE; // Для услуг без единицы измерения (например, "обслуживание")
    }

    private InvoiceDto mapToDto(Invoice invoice) {
        InvoiceDto dto = new InvoiceDto();
        dto.setId(invoice.getId());
        dto.setAccountNumber(invoice.getAccount().getAccountNumber());
        dto.setPeriodStart(invoice.getPeriodStart());
        dto.setPeriodEnd(invoice.getPeriodEnd());
        dto.setTotalAmount(invoice.getTotalAmount());
        dto.setStatus(invoice.getStatus().name());
        dto.setCreatedAt(invoice.getCreatedAt());
        dto.setDetails(invoice.getDetails().stream().map(this::mapDetailToDto).collect(Collectors.toList()));
        return dto;
    }

    private InvoiceDetailDto mapDetailToDto(InvoiceDetail detail) {
        InvoiceDetailDto dto = new InvoiceDetailDto();
        dto.setServiceName(detail.getService().getName());
        dto.setConsumption(detail.getConsumption());
        dto.setUnitOfMeasurement(detail.getService().getUnitOfMeasurement());
        dto.setAmount(detail.getAmount());
        return dto;
    }
}