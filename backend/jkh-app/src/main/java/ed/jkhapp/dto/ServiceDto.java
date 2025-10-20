package ed.jkhapp.dto;

public class ServiceDto {
    private Long id;
    private String name;
    private String unitOfMeasurement;
    private String description;

    public ServiceDto() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getUnitOfMeasurement() { return unitOfMeasurement; }
    public void setUnitOfMeasurement(String unitOfMeasurement) { this.unitOfMeasurement = unitOfMeasurement; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}