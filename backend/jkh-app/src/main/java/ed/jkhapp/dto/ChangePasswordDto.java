package ed.jkhapp.dto;

public record ChangePasswordDto(
        String oldPassword,
        String newPassword
) {}