package ed.jkhapp.service;

import ed.jkhapp.dto.AdminUnitDto;
import ed.jkhapp.dto.UnitRequestDto; // Создадим этот DTO
import ed.jkhapp.dto.PendingUnitDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.*;
import ed.jkhapp.model.enums.ERole;
import ed.jkhapp.model.enums.UnitStatus;
import ed.jkhapp.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResidentialUnitService {

    private final ResidentialUnitRepository unitRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ResidentialUnitService(ResidentialUnitRepository u, UserRepository ur, NotificationService ns) {
        this.unitRepository = u;
        this.userRepository = ur;
        this.notificationService = ns;
    }

    // Пользователь подает заявку на добавление объекта
    @Transactional
    public void requestUnitAssignment(UnitRequestDto dto, String username) {
        User user = userRepository.findByUsername(username).orElseThrow(/*...*/);

        ResidentialUnit unit = new ResidentialUnit();
        unit.setAddress(dto.address());
        unit.setApartmentNumber(dto.apartmentNumber());
        unit.setPersonalAccount(dto.personalAccount());
        unit.setConfirmationCode(dto.confirmationCode());
        unit.setArea(dto.area());
        unit.setOwner(user);
        unit.setStatus(UnitStatus.PENDING); // Статус "В ожидании"
        unitRepository.save(unit);

        // Отправляем уведомление всем админам
        List<User> admins = userRepository.findByRoles_Name(ERole.ROLE_ADMIN);
        for (User admin : admins) {
            notificationService.createNotification(admin, "Новая заявка на объект",
                    "Пользователь " + user.getFullName() + " хочет добавить объект: " + dto.address());
        }
    }

    // Админ подтверждает или отклоняет заявку
    @Transactional
    public void reviewUnitRequest(Long unitId, boolean approve) {
        ResidentialUnit unit = unitRepository.findById(unitId).orElseThrow(/*...*/);
        User owner = unit.getOwner();

        if (approve) {
            unit.setStatus(UnitStatus.CONFIRMED);
            notificationService.createNotification(owner, "Объект подтвержден",
                    "Ваш объект " + unit.getAddress() + " был успешно подтвержден администратором.");
        } else {
            unit.setStatus(UnitStatus.REJECTED);
            notificationService.createNotification(owner, "Заявка на объект отклонена",
                    "Ваша заявка на добавление объекта " + unit.getAddress() + " была отклонена. Проверьте данные и попробуйте снова.");
        }
        unitRepository.save(unit);
    }

    // Получение списка своих объектов для пользователя
    public List<ResidentialUnit> getMyUnits(String username) {
        User user = userRepository.findByUsername(username).orElseThrow(/*...*/);
        return unitRepository.findByOwnerId(user.getId());
    }

    // ЗАМЕНИТЕ СТАРЫЙ МЕТОД getPendingUnitRequests НА ЭТОТ
    @Transactional(readOnly = true) // Важно добавить @Transactional, чтобы owner загрузился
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
                        unit.getArea()
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public ResidentialUnit adminCreateUnitForUser(Long userId, AdminUnitDto dto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ResidentialUnit unit = new ResidentialUnit();
        unit.setAddress(dto.address());
        unit.setApartmentNumber(dto.apartmentNumber());
        unit.setPersonalAccount(dto.personalAccount());
        unit.setArea(dto.area());
        unit.setOwner(user);
        unit.setStatus(UnitStatus.CONFIRMED); // Админ создает сразу подтвержденный объект
        unit.setConfirmationCode("ADMIN_CREATED"); // Ставим заглушку

        return unitRepository.save(unit);
    }

    @Transactional
    public ResidentialUnit adminUpdateUnit(Long unitId, AdminUnitDto dto) {
        ResidentialUnit unit = unitRepository.findById(unitId)
                .orElseThrow(() -> new ResourceNotFoundException("Unit not found"));

        unit.setAddress(dto.address());
        unit.setApartmentNumber(dto.apartmentNumber());
        unit.setPersonalAccount(dto.personalAccount());
        unit.setArea(dto.area());

        return unitRepository.save(unit);
    }

    @Transactional
    public void adminDeleteUnit(Long unitId) {
        if (!unitRepository.existsById(unitId)) {
            throw new ResourceNotFoundException("Unit not found");
        }
        // Здесь в будущем можно добавить проверку, что на объект не ссылаются счета/заявки
        unitRepository.deleteById(unitId);
    }
}