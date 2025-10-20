package ed.jkhapp.service;

import ed.jkhapp.dto.ServiceDto;
import ed.jkhapp.dto.TariffDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.Tariff;
import ed.jkhapp.repository.ServiceRepository;
import ed.jkhapp.repository.TariffRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TariffService {

    private final ServiceRepository serviceRepository;
    private final TariffRepository tariffRepository;

    public TariffService(ServiceRepository serviceRepository, TariffRepository tariffRepository) {
        this.serviceRepository = serviceRepository;
        this.tariffRepository = tariffRepository;
    }

    // --- Методы для Услуг (Services) ---

    @Transactional
    public ServiceDto createService(ServiceDto serviceDto) {
        ed.jkhapp.model.Service service = new ed.jkhapp.model.Service();
        service.setName(serviceDto.getName());
        service.setDescription(serviceDto.getDescription());
        service.setUnitOfMeasurement(serviceDto.getUnitOfMeasurement());

        ed.jkhapp.model.Service savedService = serviceRepository.save(service);
        return mapServiceToDto(savedService);
    }

    @Transactional(readOnly = true)
    public List<ServiceDto> getAllServices() {
        return serviceRepository.findAll().stream()
                .map(this::mapServiceToDto)
                .collect(Collectors.toList());
    }

    // --- Методы для Тарифов (Tariffs) ---

    @Transactional
    public TariffDto createTariff(TariffDto tariffDto) {
        ed.jkhapp.model.Service service = serviceRepository.findById(tariffDto.getServiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with id: " + tariffDto.getServiceId()));

        Tariff tariff = new Tariff();
        tariff.setService(service);
        tariff.setPricePerUnit(tariffDto.getPricePerUnit());
        tariff.setStartDate(tariffDto.getStartDate());
        tariff.setEndDate(tariffDto.getEndDate());

        Tariff savedTariff = tariffRepository.save(tariff);
        return mapTariffToDto(savedTariff);
    }

    private ServiceDto mapServiceToDto(ed.jkhapp.model.Service service) {
        ServiceDto dto = new ServiceDto();
        dto.setId(service.getId());
        dto.setName(service.getName());
        dto.setDescription(service.getDescription());
        dto.setUnitOfMeasurement(service.getUnitOfMeasurement());
        return dto;
    }

    private TariffDto mapTariffToDto(Tariff tariff) {
        TariffDto dto = new TariffDto();
        dto.setId(tariff.getId());
        dto.setPricePerUnit(tariff.getPricePerUnit());
        dto.setStartDate(tariff.getStartDate());
        dto.setEndDate(tariff.getEndDate());
        if (tariff.getService() != null) {
            dto.setServiceId(tariff.getService().getId());
            dto.setServiceName(tariff.getService().getName());
        }
        return dto;
    }
}