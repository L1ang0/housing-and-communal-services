package ed.jkhapp.service;

import ed.jkhapp.dto.InvoiceDto;       // и этот DTO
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

@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final PersonalAccountRepository personalAccountRepository;
    private final ServiceTypeRepository serviceTypeRepository; // Используем ServiceType
    private final TariffRepository tariffRepository;
    private final UserRepository userRepository;

    public InvoiceService(InvoiceRepository invoiceRepository, PersonalAccountRepository personalAccountRepository,
                          ServiceTypeRepository serviceTypeRepository, TariffRepository tariffRepository,
                          UserRepository userRepository) {
        this.invoiceRepository = invoiceRepository;
        this.personalAccountRepository = personalAccountRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.tariffRepository = tariffRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<InvoiceDto> getInvoicesForUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<PersonalAccount> userAccounts = personalAccountRepository.findByOwnerId(user.getId());
        List<Invoice> invoices = new ArrayList<>();
        for (PersonalAccount account : userAccounts) {
            invoices.addAll(invoiceRepository.findByPersonalAccountIdOrderByPeriodDesc(account.getId()));
        }

        // Тут нужно будет создать маппер в DTO
        // return invoices.stream().map(this::mapToDto).collect(Collectors.toList());
        return new ArrayList<>(); // Временная заглушка
    }

    /**
     * Генерирует ежемесячные квитанции для ВСЕХ лицевых счетов в системе.
     */
    @Transactional
    public void generateMonthlyInvoices() {
        List<PersonalAccount> allAccounts = personalAccountRepository.findAll();
        List<ServiceType> allServiceTypes = serviceTypeRepository.findAll();
        LocalDate period = LocalDate.now().withDayOfMonth(1).minusMonths(1); // За прошлый месяц

        for (PersonalAccount account : allAccounts) {
            Invoice invoice = new Invoice();
            invoice.setPersonalAccount(account);
            invoice.setPeriod(period);
            invoice.setStatus(InvoiceStatus.UNPAID);

            List<InvoiceLine> lines = new ArrayList<>();
            BigDecimal totalAmount = BigDecimal.ZERO;

            for (ServiceType serviceType : allServiceTypes) {
                // Находим самый актуальный тариф для услуги
                Tariff activeTariff = tariffRepository.findByServiceTypeIdOrderByEffectiveDateDesc(serviceType.getId())
                        .stream().findFirst().orElse(null);

                if (activeTariff != null) {
                    BigDecimal consumption = simulateConsumption(serviceType, account.getResidentialUnit());
                    BigDecimal amount = consumption.multiply(activeTariff.getPrice()).setScale(2, RoundingMode.HALF_UP);

                    InvoiceLine line = new InvoiceLine();
                    line.setInvoice(invoice);
                    line.setServiceType(serviceType);
                    line.setTariff(activeTariff);
                    line.setConsumption(consumption);
                    line.setAmount(amount);
                    lines.add(line);

                    totalAmount = totalAmount.add(amount);
                }
            }
            invoice.setInvoiceLines(lines);
            invoice.setTotalAmount(totalAmount);
            invoiceRepository.save(invoice);
        }
    }

    private BigDecimal simulateConsumption(ServiceType serviceType, ResidentialUnit unit) {
        // Логика симуляции потребления. В будущем здесь будут данные со счетчиков.
        // Заглушка для примера
        Random random = new Random();
        if ("кв. м".equalsIgnoreCase(serviceType.getName())) { // Пример, если услуга зависит от площади
            return BigDecimal.valueOf(unit.getArea());
        } else if ("куб. м".equalsIgnoreCase(serviceType.getName())) { // Вода
            return BigDecimal.valueOf(5 + random.nextInt(10));
        }
        return BigDecimal.ONE;
    }

    // Вам нужно будет создать метод mapToDto, когда определитесь со структурой InvoiceDto
}