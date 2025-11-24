package ed.jkhapp.service;

import ed.jkhapp.dto.InvoiceDetailDto;
import ed.jkhapp.dto.InvoiceDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.*;
import ed.jkhapp.model.enums.InvoiceStatus;
import ed.jkhapp.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;
import java.time.temporal.ChronoUnit;

record ConsumptionResult(BigDecimal consumption, String note) {}

@Service
public class InvoiceService {

    private static final Logger log = LoggerFactory.getLogger(InvoiceService.class);

    private final InvoiceRepository invoiceRepository;
    private final PersonalAccountRepository personalAccountRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final TariffRepository tariffRepository;
    private final UserRepository userRepository;
    private final MeterRepository meterRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final NotificationService notificationService;

    public InvoiceService(InvoiceRepository invoiceRepository, PersonalAccountRepository personalAccountRepository,
                          ServiceTypeRepository serviceTypeRepository, TariffRepository tariffRepository,
                          UserRepository userRepository, MeterRepository meterRepository, MeterReadingRepository meterReadingRepository
                        , NotificationService notificationService) {
        this.invoiceRepository = invoiceRepository;
        this.personalAccountRepository = personalAccountRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.tariffRepository = tariffRepository;
        this.userRepository = userRepository;
        this.meterRepository = meterRepository;
        this.meterReadingRepository = meterReadingRepository;
        this.notificationService = notificationService;
    }


    @Transactional
    public void generateMonthlyInvoices() {
        log.info("--- ЗАПУСК ГЕНЕРАЦИИ ЕЖЕМЕСЯЧНЫХ КВИТАНЦИЙ ---");
        List<PersonalAccount> allAccounts = personalAccountRepository.findAll();
        if (allAccounts.isEmpty()) {
            log.warn("Не найдено ни одного лицевого счета. Генерация прервана.");
            return;
        }
        log.info("Найдено лицевых счетов для обработки: {}", allAccounts.size());

        List<ServiceType> allServiceTypes = serviceTypeRepository.findAll();
        if (allServiceTypes.isEmpty()) {
            log.warn("Не найдено ни одной услуги. Генерация прервана.");
            return;
        }

        LocalDate period = LocalDate.now().withDayOfMonth(1).minusMonths(1);
        log.info("Расчетный период: {}", period);

        for (PersonalAccount account : allAccounts) {
            log.info("Обработка счета №: {}", account.getAccountNumber());
            Invoice invoice = new Invoice();
            invoice.setPersonalAccount(account);
            invoice.setPeriod(period);
            invoice.setStatus(InvoiceStatus.UNPAID);

            List<InvoiceLine> lines = new ArrayList<>();
            BigDecimal totalAmount = BigDecimal.ZERO;

            for (ServiceType serviceType : allServiceTypes) {
                Tariff activeTariff = tariffRepository.findByServiceTypeIdOrderByEffectiveDateDesc(serviceType.getId())
                        .stream().findFirst().orElse(null);

                if (activeTariff != null) {
                    // --- ИСПРАВЛЕНИЕ: Получаем объект ConsumptionResult ---
                    ConsumptionResult result = calculateConsumption(account.getResidentialUnit(), serviceType, period);
                    BigDecimal consumption = result.consumption();
                    String note = result.note();

                    if (consumption.compareTo(BigDecimal.ZERO) >= 0) {
                        BigDecimal amount = consumption.multiply(activeTariff.getPrice()).setScale(2, RoundingMode.HALF_UP);

                        InvoiceLine line = new InvoiceLine();
                        line.setInvoice(invoice);
                        line.setServiceType(serviceType);
                        line.setTariff(activeTariff);
                        line.setConsumption(consumption);
                        line.setAmount(amount);
                        line.setCalculationNote(note); // Сохраняем примечание
                        lines.add(line);

                        totalAmount = totalAmount.add(amount);
                    }
                }
            }

            if (lines.isEmpty()) {
                log.warn("Для счета №{} не было сформировано ни одной строки. Квитанция не будет создана.", account.getAccountNumber());
                continue;
            }

            invoice.setInvoiceLines(lines);
            invoice.setTotalAmount(totalAmount);
            invoiceRepository.save(invoice);
            log.info("===> УСПЕШНО СОХРАНЕНА КВИТАНЦИЯ для счета №{} на сумму {} Br", account.getAccountNumber(), totalAmount);
            String message = String.format("Сформирован новый счет за %s на сумму %.2f BYN.",
                    period.getMonth().name(), totalAmount);
            notificationService.createNotification(account.getOwner(), "Сформирован новый счет", message, "/my-invoices");
        }
        log.info("--- ГЕНЕРАЦИЯ ЕЖЕМЕСЯЧНЫХ КВИТАНЦИЙ ЗАВЕРШЕНА ---");
    }


    private ConsumptionResult calculateConsumption(ResidentialUnit unit, ServiceType serviceType, LocalDate period) {
        log.info(" > Расчет для услуги '{}' для объекта '{}'...", serviceType.getName(), unit.getAddress());
        Optional<Meter> meterOpt = meterRepository.findByResidentialUnitIdAndServiceTypeId(unit.getId(), serviceType.getId());

        if (meterOpt.isPresent()) {
            Meter meter = meterOpt.get();
            List<MeterReading> readings = meterReadingRepository.findTop2ByMeterIdAndReadingDateBetweenOrderByReadingDateDesc(
                    meter.getId(),
                    period.minusMonths(1),
                    period.withDayOfMonth(period.lengthOfMonth())
            );

            if (readings.size() >= 2) {
                BigDecimal consumption = readings.get(0).getValue().subtract(readings.get(1).getValue());
                log.info("   -> Расчет по счетчику '{}' (разница): {} - {} = {}", meter.getSerialNumber(), readings.get(0).getValue(), readings.get(1).getValue(), consumption);
                return new ConsumptionResult(consumption.max(BigDecimal.ZERO), "По показаниям");
            } else {
                log.warn("   -> Показания по счетчику '{}' за текущий период не поданы. Расчет по среднему.", meter.getSerialNumber());
                BigDecimal averageConsumption = calculateAverageConsumption(meter);
                if (averageConsumption != null) {
                    notificationService.createNotification(unit.getOwner(), "Расчет по среднему",
                            String.format("Вы не подали показания по счетчику '%s'. Расчет за этот месяц произведен по вашему среднему потреблению.", serviceType.getName()), "/meters");
                    return new ConsumptionResult(averageConsumption, "По среднему");
                }
            }
        }

        notificationService.createNotification(unit.getOwner(), "Расчет по нормативу",
                String.format("По услуге '%s' расчет произведен по общему нормативу.", serviceType.getName()));
        return calculateConsumptionByNormative(unit, serviceType.getUnitOfMeasurement());
    }

    private BigDecimal calculateAverageConsumption(Meter meter) {
        List<MeterReading> lastReadings = meterReadingRepository.findTop6ByMeterIdOrderByReadingDateDesc(meter.getId());
        if (lastReadings.size() < 2) {
            log.warn("   -> Недостаточно данных для расчета среднего (нужно мин. 2).");
            return null;
        }
        List<BigDecimal> consumptions = new ArrayList<>();
        for (int i = 0; i < lastReadings.size() - 1; i++) {
            BigDecimal diff = lastReadings.get(i).getValue().subtract(lastReadings.get(i + 1).getValue());
            if (diff.compareTo(BigDecimal.ZERO) >= 0) {
                consumptions.add(diff);
            }
        }
        if (consumptions.isEmpty()) {
            log.warn("   -> Не найдено положительных периодов потребления для расчета среднего.");
            return null;
        }
        BigDecimal sum = consumptions.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal average = sum.divide(new BigDecimal(consumptions.size()), 2, RoundingMode.HALF_UP);
        log.info("   -> Среднее потребление по {} периодам составило: {}", consumptions.size(), average);
        return average;
    }

    private ConsumptionResult calculateConsumptionByNormative(ResidentialUnit unit, String unitOfMeasurement) {
        log.info("   -> Расчет по нормативу для '{}'", unitOfMeasurement);
        Random random = new Random();
        if ("кв. м".equalsIgnoreCase(unitOfMeasurement)) {
            return new ConsumptionResult(BigDecimal.valueOf(unit.getArea()), "По нормативу (площадь)");
        } else if ("чел.".equalsIgnoreCase(unitOfMeasurement)) {
            return new ConsumptionResult(BigDecimal.valueOf(unit.getResidentsCount()), "По нормативу (кол-во жильцов)");
        } else if ("куб. м".equalsIgnoreCase(unitOfMeasurement)) {
            return new ConsumptionResult(BigDecimal.valueOf(5.0 * unit.getResidentsCount()), "По нормативу (вода)");
        } else if ("кВт·ч".equalsIgnoreCase(unitOfMeasurement)) {
            return new ConsumptionResult(BigDecimal.valueOf(100 + random.nextInt(50)), "По нормативу (электричество)");
        }
        return new ConsumptionResult(BigDecimal.ONE, "Фиксированная услуга");
    }

    @Transactional(readOnly = true)
    public List<InvoiceDto> getAllInvoices() {
        log.info("Запрос на получение всех счетов в системе.");
        return invoiceRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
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
        return invoices.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    private static final BigDecimal PENALTY_RATE_PER_DAY = new BigDecimal("0.001"); // 0.1% в день
    private static final int NOTIFICATION_INTERVAL_DAYS = 14; // Интервал для повторной отправки уведомлений (14 дней)

    @Scheduled(cron = "0 06 21 * * ?")
    @Transactional
    public void checkAndMarkOverdueInvoices() {
        log.info("--- ЗАПУСК ПРОВЕРКИ ПРОСРОЧЕННЫХ СЧЕТОВ И НАЧИСЛЕНИЯ ПЕНИ ---");

        LocalDate today = LocalDate.now();
        LocalDate startOfCurrentMonth = today.withDayOfMonth(1);

        List<Invoice> overdueCandidates = invoiceRepository.findByStatusInAndPeriodBefore(
                List.of(InvoiceStatus.UNPAID, InvoiceStatus.OVERDUE),
                startOfCurrentMonth
        );

        if (overdueCandidates.isEmpty()) {
            log.info("Просроченных счетов не найдено.");
            return;
        }

        log.info("Найдено {} счетов для проверки/начисления пени.", overdueCandidates.size());

        for (Invoice invoice : overdueCandidates) {
            boolean isFirstOverdue = false; // Флаг, что счет стал просроченным только что

            // 1. Меняем статус, если он еще не был изменен
            if (invoice.getStatus() == InvoiceStatus.UNPAID) {
                invoice.setStatus(InvoiceStatus.OVERDUE);
                isFirstOverdue = true; // Запоминаем, что это первое уведомление
                log.info("Счет ID {} помечен как просроченный.", invoice.getId());
            }

            // 2. Рассчитываем и начисляем пеню (эта логика остается)
            LocalDate penaltyStartDate = invoice.getPeriod().plusMonths(1).withDayOfMonth(26);
            if (today.isAfter(penaltyStartDate)) {
                long daysOverdue = ChronoUnit.DAYS.between(penaltyStartDate, today);
                BigDecimal newPenalty = invoice.getTotalAmount()
                        .multiply(PENALTY_RATE_PER_DAY)
                        .multiply(new BigDecimal(daysOverdue))
                        .setScale(2, RoundingMode.HALF_UP);

                if (newPenalty.compareTo(invoice.getPenalty()) > 0) {
                    invoice.setPenalty(newPenalty);
                }
            }

            LocalDate lastNotificationDate = invoice.getLastPenaltyNotificationSent();
            boolean shouldSendNotification = false;

            if (isFirstOverdue) {
                // Если счет ТОЛЬКО ЧТО стал просроченным, отправляем уведомление сразу
                shouldSendNotification = true;
            } else if (lastNotificationDate == null || ChronoUnit.DAYS.between(lastNotificationDate, today) >= NOTIFICATION_INTERVAL_DAYS) {
                // Или если уведомление еще не отправлялось, ИЛИ прошло 14 (или больше) дней с последней отправки
                shouldSendNotification = true;
            }

            if (shouldSendNotification) {
                User owner = invoice.getPersonalAccount().getOwner();
                String message = String.format(
                        "По вашему счету за %s имеется задолженность. Сумма основного долга: %.2f BYN. Начислена пеня: %.2f BYN. Итого к оплате: %.2f BYN.",
                        invoice.getPeriod().format(DateTimeFormatter.ofPattern("LLLL yyyy", new Locale("ru"))),
                        invoice.getTotalAmount(),
                        invoice.getPenalty(),
                        invoice.getTotalAmountWithPenalty()
                );
                notificationService.createNotification(owner, "Внимание: просроченный платеж!", message, "/my-invoices");

                // Обновляем дату последней отправки
                invoice.setLastPenaltyNotificationSent(today);
                log.info("Отправлено уведомление о задолженности по счету ID {}", invoice.getId());
            }

            invoiceRepository.save(invoice); // Сохраняем все изменения (статус, пеня, дата уведомления)
        }
        log.info("--- ПРОВЕРКА ПРОСРОЧЕННЫХ СЧЕТОВ ЗАВЕРШЕНА ---");
    }



    private InvoiceDto mapToDto(Invoice invoice) {
        List<InvoiceDetailDto> detailDtos = invoice.getInvoiceLines().stream()
                .map(this::mapLineToDetailDto)
                .collect(Collectors.toList());

        return new InvoiceDto(
                invoice.getId(),
                invoice.getPersonalAccount().getAccountNumber(),
                invoice.getPeriod(),
                invoice.getTotalAmount(),
                invoice.getPenalty(),
                invoice.getTotalAmountWithPenalty(),
                invoice.getStatus().name(),
                invoice.getCreatedAt(),
                detailDtos
        );
    }

    private InvoiceDetailDto mapLineToDetailDto(InvoiceLine line) {
        return new InvoiceDetailDto(
                line.getServiceType().getName(),
                line.getConsumption(),
                line.getTariff().getPrice(),
                line.getTariff().getUnitOfMeasurement(),
                line.getCalculationNote(),
                line.getAmount()
        );
    }
}