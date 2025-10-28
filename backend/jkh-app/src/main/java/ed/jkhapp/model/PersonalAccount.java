package ed.jkhapp.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.Objects;

@Entity
@Table(name = "personal_accounts")
public class PersonalAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Уникальный номер лицевого счета
    @Column(nullable = false, unique = true)
    private String accountNumber;

    // Текущий баланс. Положительное значение - переплата, отрицательное - долг.
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal balance = BigDecimal.ZERO;

    // Связь "один к одному": один объект недвижимости имеет один лицевой счет.
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "unit_id", nullable = false)
    private ResidentialUnit residentialUnit;

    // Владелец счета (через объект недвижимости)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    // Конструкторы, Геттеры, Сеттеры

    public PersonalAccount() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public void setAccountNumber(String accountNumber) {
        this.accountNumber = accountNumber;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public void setBalance(BigDecimal balance) {
        this.balance = balance;
    }

    public ResidentialUnit getResidentialUnit() {
        return residentialUnit;
    }

    public void setResidentialUnit(ResidentialUnit residentialUnit) {
        this.residentialUnit = residentialUnit;
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }
}