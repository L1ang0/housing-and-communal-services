package ed.jkhapp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record InvoiceDto(
        Long id,
        String accountNumber,
        LocalDate period,
        BigDecimal totalAmount,
        BigDecimal penalty,
        BigDecimal totalAmountWithPenalty,
        String status,
        LocalDateTime createdAt,
        List<InvoiceDetailDto> details
) {}