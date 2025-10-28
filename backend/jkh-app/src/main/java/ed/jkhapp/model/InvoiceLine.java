package ed.jkhapp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "invoice_lines")
// ИЗМЕНЕНИЕ: Класс переименован в invoiceLine для соответствия с тем, что мы писали ранее.
// Если у вас он уже называется invoiceLine, оставьте как есть. Если нет - лучше переименовать для ясности.
public class InvoiceLine {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invoice_id")
    @JsonIgnore
    private Invoice invoice;

    // --- ИЗМЕНЕНИЕ: Связь теперь с ServiceType, а не с Service ---
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "service_type_id")
    private ServiceType serviceType;

    // --- ИЗМЕНЕНИЕ: Добавляем связь с тарифом, по которому был расчет ---
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tariff_id", nullable = false)
    private Tariff tariff;

    @Column(precision = 10, scale = 3)
    private BigDecimal consumption;

    @Column(precision = 12, scale = 2)
    private BigDecimal amount;

    public InvoiceLine() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Invoice getInvoice() { return invoice; }
    public void setInvoice(Invoice invoice) { this.invoice = invoice; }

    // --- ИЗМЕНЕНИЕ: Геттеры и сеттеры для новых полей ---
    public ServiceType getServiceType() { return serviceType; }
    public void setServiceType(ServiceType serviceType) { this.serviceType = serviceType; }
    public Tariff getTariff() { return tariff; }
    public void setTariff(Tariff tariff) { this.tariff = tariff; }

    public BigDecimal getConsumption() { return consumption; }
    public void setConsumption(BigDecimal consumption) { this.consumption = consumption; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
}