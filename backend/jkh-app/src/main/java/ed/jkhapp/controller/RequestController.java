package ed.jkhapp.controller;

import ed.jkhapp.dto.*;
import ed.jkhapp.service.RequestService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/requests") // Оставляем без /api, как мы и договорились
public class RequestController {

    private final RequestService requestService;

    public RequestController(RequestService requestService) {
        this.requestService = requestService;
    }

    /**
     * Создать новую заявку.
     * Доступно только пользователям с ролью RESIDENT.
     */
    @PostMapping
    @PreAuthorize("hasRole('RESIDENT')")
    public ResponseEntity<RequestDto> createRequest(@RequestBody CreateRequestDto dto, @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.createRequest(dto, userDetails.getUsername()));
    }

    /**
     * Получить список ВСЕХ заявок.
     * Доступно только пользователям с ролями ADMIN или EMPLOYEE.
     */
    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<RequestDto>> getAllRequests() {
        return ResponseEntity.ok(requestService.getAllRequests());
    }

    /**
     * Получить список СВОИХ заявок.
     * Доступно пользователям с ролью RESIDENT.
     */
    @GetMapping("/my")
    @PreAuthorize("hasRole('RESIDENT')")
    public ResponseEntity<List<RequestDto>> getMyRequests(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.getMyRequests(userDetails.getUsername()));
    }

    /**
     * Обновить статус заявки.
     * Доступно только пользователям с ролью EMPLOYEE.
     * Админ (если у него нет роли EMPLOYEE) сделать этого не может.
     */
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<RequestDto> updateStatus(@PathVariable Long id, @RequestBody UpdateRequestStatusDto dto, @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.updateRequestStatus(id, dto, userDetails.getUsername()));
    }

    /**
     * Добавить комментарий к заявке.
     * Доступно создателю заявки, а также сотрудникам и админам (логика проверки внутри сервиса).
     */
    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentDto> addComment(@PathVariable Long id, @RequestBody Map<String, String> payload, @AuthenticationPrincipal UserDetails userDetails) {
        String text = payload.get("text");
        return ResponseEntity.ok(requestService.addComment(id, text, userDetails.getUsername()));
    }

    // --- ДОБАВЬТЕ ЭТОТ НОВЫЙ ЭНДПОИНТ ---
    @PutMapping("/{id}")
    @PreAuthorize("@requestService.isRequestOwner(authentication, #id)")
    public ResponseEntity<RequestDto> updateRequest(@PathVariable Long id, @RequestBody UpdateRequestDto dto) {
        return ResponseEntity.ok(requestService.updateRequest(id, dto));
    }

    // --- ИЗМЕНИТЕ ЭТУ АННОТАЦИЮ ---
    @DeleteMapping("/{id}")
    @PreAuthorize("@requestService.canCancelRequest(authentication, #id)")
    public ResponseEntity<?> cancelRequest(@PathVariable Long id) {
        requestService.cancelRequest(id);
        return ResponseEntity.ok(Map.of("message", "Заявка успешно отменена."));
    }
}