package ed.jkhapp.dto;

import java.math.BigDecimal;

public class InvoiceDetailDto {
    private String serviceName;
    private BigDecimal consumption;
    private String unitOfMeasurement;
    private BigDecimal amount;

    public InvoiceDetailDto() {
    }

    public String getServiceName() { return serviceName; }
    public void setServiceName(String serviceName) { this.serviceName = serviceName; }
    public BigDecimal getConsumption() { return consumption; }
    public void setConsumption(BigDecimal consumption) { this.consumption = consumption; }
    public String getUnitOfMeasurement() { return unitOfMeasurement; }
    public void setUnitOfMeasurement(String unitOfMeasurement) { this.unitOfMeasurement = unitOfMeasurement; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
}