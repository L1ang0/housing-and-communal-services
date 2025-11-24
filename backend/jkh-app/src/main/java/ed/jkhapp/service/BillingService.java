package ed.jkhapp.service;

import ed.jkhapp.dto.ServiceTypeDto;
import ed.jkhapp.dto.TariffDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.ServiceType;
import ed.jkhapp.model.Tariff;
import ed.jkhapp.repository.ServiceTypeRepository;
import ed.jkhapp.repository.TariffRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ed.jkhapp.exception.BadRequestException;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BillingService {

    private final ServiceTypeRepository serviceTypeRepository;
    private final TariffRepository tariffRepository;

    public BillingService(ServiceTypeRepository serviceTypeRepository, TariffRepository tariffRepository) {
        this.serviceTypeRepository = serviceTypeRepository;
        this.tariffRepository = tariffRepository;
    }

    @Transactional(readOnly = true)
    public List<ServiceTypeDto> getAllServiceTypes() {
        return serviceTypeRepository.findAll().stream()
                .map(this::mapToServiceTypeDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ServiceTypeDto createServiceType(ServiceTypeDto dto) {
        ServiceType serviceType = new ServiceType();
        serviceType.setName(dto.name());
        serviceType.setUnitOfMeasurement(dto.unitOfMeasurement());
        return mapToServiceTypeDto(serviceTypeRepository.save(serviceType));
    }

    @Transactional
    public ServiceTypeDto updateServiceType(Long id, ServiceTypeDto dto) {
        ServiceType serviceType = serviceTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Услуга с ID " + id + " не найдена"));
        serviceType.setName(dto.name());
        serviceType.setUnitOfMeasurement(dto.unitOfMeasurement());
        return mapToServiceTypeDto(serviceTypeRepository.save(serviceType));
    }

    @Transactional
    public void deleteServiceType(Long id) {
        if (tariffRepository.existsByServiceTypeId(id)) {
            throw new BadRequestException("Невозможно удалить услугу, так как для нее существуют тарифы.");
        }
        serviceTypeRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<TariffDto> getTariffsForService(Long serviceTypeId) {
        return tariffRepository.findByServiceTypeIdOrderByEffectiveDateDesc(serviceTypeId).stream()
                .map(this::mapToTariffDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public TariffDto createTariff(TariffDto dto) {
        ServiceType serviceType = serviceTypeRepository.findById(dto.serviceTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Услуга с ID " + dto.serviceTypeId() + " не найдена"));

        Tariff tariff = new Tariff();
        tariff.setServiceType(serviceType);
        tariff.setPrice(dto.price());
        tariff.setUnitOfMeasurement(dto.unitOfMeasurement());
        tariff.setEffectiveDate(dto.effectiveDate());

        return mapToTariffDto(tariffRepository.save(tariff));
    }

    @Transactional
    public TariffDto updateTariff(Long id, TariffDto dto) {
        Tariff tariff = tariffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Тариф с ID " + id + " не найден"));

        ServiceType serviceType = serviceTypeRepository.findById(dto.serviceTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Услуга с ID " + dto.serviceTypeId() + " не найдена"));

        tariff.setServiceType(serviceType);
        tariff.setPrice(dto.price());
        tariff.setUnitOfMeasurement(dto.unitOfMeasurement());
        tariff.setEffectiveDate(dto.effectiveDate());

        return mapToTariffDto(tariffRepository.save(tariff));
    }

    @Transactional
    public void deleteTariff(Long id) {
        if (!tariffRepository.existsById(id)) {
            throw new ResourceNotFoundException("Тариф с ID " + id + " не найден");
        }
        tariffRepository.deleteById(id);
    }

    private ServiceTypeDto mapToServiceTypeDto(ServiceType serviceType) {
        return new ServiceTypeDto(serviceType.getId(), serviceType.getName(), serviceType.getUnitOfMeasurement());
    }

    private TariffDto mapToTariffDto(Tariff tariff) {
        return new TariffDto(
                tariff.getId(),
                tariff.getServiceType().getId(),
                tariff.getServiceType().getName(),
                tariff.getPrice(),
                tariff.getUnitOfMeasurement(),
                tariff.getEffectiveDate()
        );
    }
}