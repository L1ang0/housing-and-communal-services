package ed.jkhapp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import ed.jkhapp.model.enums.UnitStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "residential_units")
public class ResidentialUnit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String address; // Например, "ул. Ленина, д. 10"

    @Column(length = 50)
    private String apartmentNumber; // Например, "кв. 5"

    @Column(unique = true, length = 100)
    private String personalAccount; // Уникальный лицевой счет

    @Column(nullable = false, length = 100)
    private String confirmationCode; // "Секретный код" с квитанции

    @Column(name = "area", nullable = false)
    private Double area; // Площадь в м²

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private UnitStatus status; // PENDING, CONFIRMED, REJECTED

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore // Важно, чтобы избежать бесконечных циклов при сериализации
    private User owner;

    // Конструкторы

    public ResidentialUnit() {
    }

    // Геттеры и сеттеры

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getApartmentNumber() {
        return apartmentNumber;
    }

    public void setApartmentNumber(String apartmentNumber) {
        this.apartmentNumber = apartmentNumber;
    }

    public String getPersonalAccount() {
        return personalAccount;
    }

    public void setPersonalAccount(String personalAccount) {
        this.personalAccount = personalAccount;
    }

    public String getConfirmationCode() {
        return confirmationCode;
    }

    public void setConfirmationCode(String confirmationCode) {
        this.confirmationCode = confirmationCode;
    }

    public UnitStatus getStatus() {
        return status;
    }

    public void setStatus(UnitStatus status) {
        this.status = status;
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Double getArea() {
        return area;
    }

    public void setArea(Double area) {
        this.area = area;
    }
}