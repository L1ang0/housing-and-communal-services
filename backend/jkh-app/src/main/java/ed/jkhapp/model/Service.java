package ed.jkhapp.model;

import jakarta.persistence.*;

@Entity
@Table(name = "services")
public class Service {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "service_id")
    private Long id;

    @Column(length = 100, nullable = false)
    private String name;

    @Column(name = "unit_of_measurement", length = 20)
    private String unitOfMeasurement;

    @Lob
    private String description;

    public Service() {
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
