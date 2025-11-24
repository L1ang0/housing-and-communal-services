package ed.jkhapp.service;

import ed.jkhapp.dto.CreateMeterDto;
import ed.jkhapp.dto.MeterDto;
import ed.jkhapp.dto.MeterReadingDto;
import ed.jkhapp.dto.UpdateMeterDto;
import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.*;
import ed.jkhapp.model.enums.ERole;
import ed.jkhapp.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MeterService {

    private final MeterRepository meterRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final UserRepository userRepository;
    private final ResidentialUnitRepository unitRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final NotificationService notificationService;

    public MeterService(MeterRepository meterRepository, MeterReadingRepository meterReadingRepository, UserRepository userRepository,
                        NotificationService notificationService, ResidentialUnitRepository unitRepository, ServiceTypeRepository serviceTypeRepository) {
        this.meterRepository = meterRepository;
        this.meterReadingRepository = meterReadingRepository;
        this.userRepository = userRepository;
        this.unitRepository = unitRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<MeterDto> getMetersForUser(String username) {
        User user = userRepository.findByUsername(username).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return meterRepository.findByResidentialUnitOwnerId(user.getId()).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void submitReading(Long meterId, BigDecimal value, String username) {
        // 1. ПРОВЕРКА ВХОДНЫХ ДАННЫХ
        if (value == null) {
            throw new BadRequestException("Значение показания не может быть пустым.");
        }
        if (value.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Значение показания не может быть отрицательным.");
        }

        User user = userRepository.findByUsername(username).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Meter meter = meterRepository.findById(meterId).orElseThrow(() -> new ResourceNotFoundException("Счетчик не найден"));

        if (!meter.getResidentialUnit().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("Этот счетчик вам не принадлежит.");
        }

        // 2. ПРОВЕРКА, ЧТО ПОКАЗАНИЕ НЕ МЕНЬШЕ ПРЕДЫДУЩЕГО
        meterReadingRepository.findTop2ByMeterIdOrderByReadingDateDesc(meterId).stream()
                .findFirst()
                .ifPresent(lastReading -> {
                    if (value.compareTo(lastReading.getValue()) < 0) {
                        throw new BadRequestException("Новое показание не может быть меньше предыдущего (" + lastReading.getValue() + ").");
                    }
                });

        MeterReading reading = new MeterReading();
        reading.setMeter(meter);
        reading.setValue(value);
        reading.setReadingDate(LocalDate.now());
        meterReadingRepository.save(reading);

        // 3. УВЕДОМЛЕНИЕ
        List<User> employees = userRepository.findByRoles_Name(ERole.ROLE_EMPLOYEE);
        String message = String.format("Пользователь %s подал новые показания (%s) по счетчику %s (%s).",
                user.getFullName(), value, meter.getSerialNumber(), meter.getServiceType().getName());
        notificationService.createMassNotification(employees, "Поданы новые показания", message);
    }

    @Transactional(readOnly = true)
    public List<MeterDto> getAllMeters() {
        return meterRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public MeterDto createMeter(CreateMeterDto dto) {
        ResidentialUnit unit = unitRepository.findById(dto.unitId()).orElseThrow(() -> new ResourceNotFoundException("Объект не найден"));
        ServiceType serviceType = serviceTypeRepository.findById(dto.serviceTypeId()).orElseThrow(() -> new ResourceNotFoundException("Услуга не найдена"));

        Meter meter = new Meter();
        meter.setResidentialUnit(unit);
        meter.setServiceType(serviceType);
        meter.setSerialNumber(dto.serialNumber());
        meter.setInstallationDate(dto.installationDate());

        Meter savedMeter = meterRepository.save(meter);

        String message = String.format("К вашему объекту '%s' был добавлен новый счетчик: %s, С/Н: %s.",
                unit.getAddress(), serviceType.getName(), savedMeter.getSerialNumber());
        notificationService.createNotification(unit.getOwner(), "Установлен новый прибор учета", message);

        return mapToDto(savedMeter);
    }

    @Transactional
    public MeterDto updateMeter(Long meterId, UpdateMeterDto dto) {
        Meter meter = meterRepository.findById(meterId)
                .orElseThrow(() -> new ResourceNotFoundException("Счетчик не найден"));

        ResidentialUnit unit = unitRepository.findById(dto.unitId())
                .orElseThrow(() -> new ResourceNotFoundException("Объект не найден"));
        ServiceType serviceType = serviceTypeRepository.findById(dto.serviceTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Услуга не найдена"));

        meter.setResidentialUnit(unit);
        meter.setServiceType(serviceType);
        meter.setSerialNumber(dto.serialNumber());
        meter.setInstallationDate(dto.installationDate());

        return mapToDto(meterRepository.save(meter));
    }


    @Transactional
    public void deleteMeter(Long meterId) {
        List<MeterReading> readings = meterReadingRepository.findByMeterId(meterId);
        meterReadingRepository.deleteAll(readings);
        meterRepository.deleteById(meterId);
    }

    private MeterDto mapToDto(Meter meter) {
        List<MeterReadingDto> lastReadings = meterReadingRepository.findTop2ByMeterIdOrderByReadingDateDesc(meter.getId())
                .stream().map(this::mapReadingToDto).collect(Collectors.toList());

        String unitAddress = meter.getResidentialUnit().getAddress() + (meter.getResidentialUnit().getApartmentNumber() != null ? ", " + meter.getResidentialUnit().getApartmentNumber() : "");

        return new MeterDto(
                meter.getId(),
                meter.getSerialNumber(),
                meter.getServiceType().getName(),
                meter.getServiceType().getUnitOfMeasurement(),
                unitAddress,
                meter.getInstallationDate(),
                lastReadings
        );
    }

    private MeterReadingDto mapReadingToDto(MeterReading reading) {
        return new MeterReadingDto(reading.getId(), reading.getReadingDate(), reading.getValue());
    }
}