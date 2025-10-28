package ed.jkhapp.model.enums;

public enum RequestStatus {
    OPEN,        // Открыта (только создана)
    IN_PROGRESS, // В работе (принята сотрудником)
    COMPLETED,   // Выполнена (завершена сотрудником)
    CLOSED       // Закрыта (подтверждена жильцом или автоматически)
}