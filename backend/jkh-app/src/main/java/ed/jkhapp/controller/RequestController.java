package ed.jkhapp.controller;

import ed.jkhapp.dto.RequestCreateDto;
import ed.jkhapp.dto.RequestDto;
import ed.jkhapp.dto.RequestUpdateDto;
import ed.jkhapp.service.RequestService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600)
@RestController
@RequestMapping("/api/requests")
public class RequestController {

    private final RequestService requestService;

    public RequestController(RequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping
    @PreAuthorize("hasRole('RESIDENT')")
    public ResponseEntity<RequestDto> createRequest(@RequestBody RequestCreateDto createDto, @AuthenticationPrincipal UserDetails userDetails) {
        RequestDto createdRequest = requestService.createRequest(createDto, userDetails.getUsername());
        return new ResponseEntity<>(createdRequest, HttpStatus.CREATED);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RESIDENT')")
    public ResponseEntity<List<RequestDto>> getCurrentUserRequests(@AuthenticationPrincipal UserDetails userDetails) {
        List<RequestDto> requests = requestService.getRequestsForUser(userDetails.getUsername());
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<RequestDto>> getAllRequests() {
        List<RequestDto> requests = requestService.getAllRequests();
        return ResponseEntity.ok(requests);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<RequestDto> updateRequestStatus(@PathVariable Long id, @RequestBody RequestUpdateDto updateDto) {
        RequestDto updatedRequest = requestService.updateRequestStatus(id, updateDto);
        return ResponseEntity.ok(updatedRequest);
    }
}