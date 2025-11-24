package ed.jkhapp.dto;

import java.math.BigDecimal;
import java.util.List;

public class ResidentialUnitDto {
    private Long id;
    private String address;
    private String unitType;
    private BigDecimal area;
    private Long ownerId;
    private List<AccountDto> accounts;
    private int residentsCount;

    public ResidentialUnitDto() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getUnitType() { return unitType; }
    public void setUnitType(String unitType) { this.unitType = unitType; }
    public BigDecimal getArea() { return area; }
    public void setArea(BigDecimal area) { this.area = area; }
    public Long getOwnerId() { return ownerId; }
    public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }
    public List<AccountDto> getAccounts() { return accounts; }
    public void setAccounts(List<AccountDto> accounts) { this.accounts = accounts; }
    public int getResidentsCount() { return residentsCount; }

}