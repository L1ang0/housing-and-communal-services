package ed.jkhapp.dto;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.List;
import ed.jkhapp.model.ResidentialUnit;

public class UserDto {
    private Long id;
    private String username;
    private String fullName;
    private String email;
    private String phone;
    private LocalDateTime createdAt;
    private Set<String> roles;
    private boolean enabled;
    private String avatarUrl;

    private List<ResidentialUnit> residentialUnits;

    public UserDto() {
    }

    public UserDto(Long id, String username, String fullName, String email, String phone, LocalDateTime createdAt, Set<String> roles, boolean enabled, String avatarUrl, List<ResidentialUnit> residentialUnits) {
        this.id = id;
        this.username = username;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.createdAt = createdAt;
        this.roles = roles;
        this.enabled = enabled;
        this.avatarUrl = avatarUrl;
        this.residentialUnits = residentialUnits;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public Set<String> getRoles() { return roles; }
    public void setRoles(Set<String> roles) { this.roles = roles; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    public List<ResidentialUnit> getResidentialUnits() {
        return residentialUnits;
    }

    public void setResidentialUnits(List<ResidentialUnit> residentialUnits) {
        this.residentialUnits = residentialUnits;
    }
}