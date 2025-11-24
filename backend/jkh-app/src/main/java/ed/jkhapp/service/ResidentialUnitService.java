package ed.jkhapp.service;

import ed.jkhapp.dto.AdminUnitDto;
import ed.jkhapp.dto.UnitRequestDto;
import ed.jkhapp.dto.UnitDetailsDto;
import ed.jkhapp.dto.PendingUnitDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.*;
import ed.jkhapp.model.enums.ERole;
import ed.jkhapp.model.enums.UnitStatus;
import ed.jkhapp.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResidentialUnitService {

    private final ResidentialUnitRepository unitRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final PersonalAccountRepository personalAccountRepository;
    private final RequestRepository requestRepository;
    private final InvoiceRepository invoiceRepository;

    public ResidentialUnitService(ResidentialUnitRepository u, UserRepository ur, NotificationService ns,
                                  PersonalAccountRepository pa, RequestRepository rr, InvoiceRepository ir) {
        this.unitRepository = u;
        this.userRepository = ur;
        this.notificationService = ns;
        this.personalAccountRepository = pa;
        this.requestRepository = rr;
        this.invoiceRepository = ir;
    }

    @Transactional
    public void requestUnitAssignment(UnitRequestDto dto, String username) {
        User user = userRepository.findByUsername(username).orElseThrow(/*...*/);

        ResidentialUnit unit = new ResidentialUnit();
        unit.setAddress(dto.address());
        unit.setApartmentNumber(dto.apartmentNumber());
        unit.setPersonalAccount(dto.personalAccount());
        unit.setConfirmationCode(dto.confirmationCode());
        unit.setArea(dto.area());
        unit.setResidentsCount(dto.residentsCount());
        unit.setOwner(user);
        unit.setStatus(UnitStatus.PENDING);
        unitRepository.save(unit);

        List<User> admins = userRepository.findByRoles_Name(ERole.ROLE_ADMIN);
        for (User admin : admins) {
            notificationService.createNotification(admin, "Новая заявка на объект",
                    "Пользователь " + user.getFullName() + " хочет добавить объект: " + dto.address());
        }
    }

    @Transactional
    public void reviewUnitRequest(Long unitId, boolean approve) {
        ResidentialUnit unit = unitRepository.findById(unitId).orElseThrow(/*...*/);
        User owner = unit.getOwner();

        if (approve) {
            unit.setStatus(UnitStatus.CONFIRMED);
            createPersonalAccountForUnit(unit);
            notificationService.createNotification(owner, "Объект подтвержден",
                    "Ваш объект " + unit.getAddress() + " был успешно подтвержден администратором.");
        } else {
            unit.setStatus(UnitStatus.REJECTED);
            notificationService.createNotification(owner, "Заявка на объект отклонена",
                    "Ваша заявка на добавление объекта " + unit.getAddress() + " была отклонена. Проверьте данные и попробуйте снова.");
        }
        unitRepository.save(unit);
    }

    public List<ResidentialUnit> getMyUnits(String username) {
        User user = userRepository.findByUsername(username).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return unitRepository.findByOwnerId(user.getId());
    }

    public List<UnitDetailsDto> getMyUnitsDetails(String username) {
        User user = userRepository.findByUsername(username).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return unitRepository.findByOwnerId(user.getId()).stream()
                .map(this::mapToDetailsDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PendingUnitDto> getPendingUnitRequests() {
        return unitRepository.findByStatus(UnitStatus.PENDING).stream()
                .map(unit -> new PendingUnitDto(
                        unit.getId(),
                        unit.getAddress(),
                        unit.getApartmentNumber(),
                        unit.getPersonalAccount(),
                        unit.getConfirmationCode(),
                        unit.getOwner().getId(),
                        unit.getOwner().getFullName(),
                        unit.getOwner().getUsername(),
                        unit.getCreatedAt(),
                        unit.getArea(),
                        unit.getResidentsCount()
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public UnitDetailsDto adminCreateUnitForUser(Long userId, AdminUnitDto dto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ResidentialUnit unit = new ResidentialUnit();
        unit.setAddress(dto.address());
        unit.setApartmentNumber(dto.apartmentNumber());
        unit.setPersonalAccount(dto.personalAccount());
        unit.setArea(dto.area());
        unit.setResidentsCount(dto.residentsCount());
        unit.setOwner(user);
        unit.setStatus(UnitStatus.CONFIRMED);
        unit.setConfirmationCode(null);

        ResidentialUnit savedUnit = unitRepository.save(unit);
        createPersonalAccountForUnit(savedUnit);
        return mapToDetailsDto(savedUnit);
    }

    @Transactional
    public UnitDetailsDto adminUpdateUnit(Long unitId, AdminUnitDto dto) {
        ResidentialUnit unit = unitRepository.findById(unitId)
                .orElseThrow(() -> new ResourceNotFoundException("Unit not found"));

        unit.setAddress(dto.address());
        unit.setApartmentNumber(dto.apartmentNumber());
        unit.setPersonalAccount(dto.personalAccount());
        unit.setArea(dto.area());
        unit.setResidentsCount(dto.residentsCount());

        return mapToDetailsDto(unitRepository.save(unit));
    }

    @Transactional
    public void adminDeleteUnit(Long unitId) {
        ResidentialUnit unit = unitRepository.findById(unitId)
                .orElseThrow(() -> new ResourceNotFoundException("Объект с ID " + unitId + " не найден"));

        List<Request> requests = requestRepository.findByResidentialUnitId(unitId);
        requestRepository.deleteAll(requests);

        personalAccountRepository.findByResidentialUnitId(unitId).ifPresent(account -> {
            List<Invoice> invoices = invoiceRepository.findByPersonalAccountIdOrderByPeriodDesc(account.getId());
            invoiceRepository.deleteAll(invoices);

            personalAccountRepository.delete(account);
        });

        unitRepository.delete(unit);
    }

    private void createPersonalAccountForUnit(ResidentialUnit unit) {
        if (personalAccountRepository.findByResidentialUnitId(unit.getId()).isPresent()) {
            return;
        }

        PersonalAccount account = new PersonalAccount();
        account.setResidentialUnit(unit);
        account.setOwner(unit.getOwner());

        String accountNumber = unit.getPersonalAccount();
        if (accountNumber == null || accountNumber.isBlank()) {
            accountNumber = "ACC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        }
        account.setAccountNumber(accountNumber);

        personalAccountRepository.save(account);
    }

    @Transactional(readOnly = true)
    public List<UnitDetailsDto> adminGetAllUnits() {
        return unitRepository.findAll().stream()
                .map(this::mapToDetailsDto)
                .collect(Collectors.toList());
    }

    public UnitDetailsDto mapToDetailsDto(ResidentialUnit unit) {
        return new UnitDetailsDto(
                unit.getId(),
                unit.getAddress(),
                unit.getApartmentNumber(),
                unit.getPersonalAccount(),
                unit.getArea(),
                unit.getResidentsCount(),
                unit.getStatus().name(),
                unit.getCreatedAt(),
                unit.getOwner().getId()
        );
    }
}