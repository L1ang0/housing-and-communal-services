package ed.jkhapp.service;

import ed.jkhapp.dto.AccountDto;
import ed.jkhapp.dto.ResidentialUnitDto;
import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.Account;
import ed.jkhapp.model.ResidentialUnit;
import ed.jkhapp.model.User;
import ed.jkhapp.model.enums.UnitType;
import ed.jkhapp.repository.AccountRepository;
import ed.jkhapp.repository.ResidentialUnitRepository;
import ed.jkhapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PropertyService {

    private final ResidentialUnitRepository unitRepository;
    private final AccountRepository accountRepository;
    private final UserRepository userRepository;

    public PropertyService(ResidentialUnitRepository unitRepository, AccountRepository accountRepository, UserRepository userRepository) {
        this.unitRepository = unitRepository;
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ResidentialUnitDto> getUnitsForCurrentUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return unitRepository.findByOwner_Id(user.getId()).stream()
                .map(this::mapUnitToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ResidentialUnitDto createUnit(ResidentialUnitDto unitDto) {
        User owner = userRepository.findById(unitDto.getOwnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Owner user not found with id: " + unitDto.getOwnerId()));

        ResidentialUnit unit = new ResidentialUnit();
        unit.setAddress(unitDto.getAddress());
        unit.setArea(unitDto.getArea());
        unit.setUnitType(UnitType.valueOf(unitDto.getUnitType()));
        unit.setOwner(owner);

        ResidentialUnit savedUnit = unitRepository.save(unit);
        return mapUnitToDto(savedUnit);
    }

    @Transactional
    public AccountDto createAccountForUnit(Long unitId, AccountDto accountDto) {
        ResidentialUnit unit = unitRepository.findById(unitId)
                .orElseThrow(() -> new ResourceNotFoundException("Residential unit not found with id: " + unitId));

        if (accountRepository.findByAccountNumber(accountDto.getAccountNumber()).isPresent()) {
            throw new BadRequestException("Account with number " + accountDto.getAccountNumber() + " already exists.");
        }

        Account account = new Account();
        account.setAccountNumber(accountDto.getAccountNumber());
        account.setBalance(accountDto.getBalance());
        account.setResidentialUnit(unit);

        Account savedAccount = accountRepository.save(account);
        return mapAccountToDto(savedAccount);
    }

    private ResidentialUnitDto mapUnitToDto(ResidentialUnit unit) {
        ResidentialUnitDto dto = new ResidentialUnitDto();
        dto.setId(unit.getId());
        dto.setAddress(unit.getAddress());
        dto.setUnitType(unit.getUnitType().name());
        dto.setArea(unit.getArea());
        if (unit.getOwner() != null) {
            dto.setOwnerId(unit.getOwner().getId());
        }
        if (unit.getAccounts() != null) {
            dto.setAccounts(unit.getAccounts().stream().map(this::mapAccountToDto).collect(Collectors.toList()));
        }
        return dto;
    }

    private AccountDto mapAccountToDto(Account account) {
        AccountDto dto = new AccountDto();
        dto.setId(account.getId());
        dto.setAccountNumber(account.getAccountNumber());
        dto.setBalance(account.getBalance());
        return dto;
    }
}