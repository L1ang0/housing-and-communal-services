package ed.jkhapp.repository;

import ed.jkhapp.model.Invoice;
import ed.jkhapp.model.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByPersonalAccountIdOrderByPeriodDesc(Long accountId);
    List<Invoice> findByStatusAndPeriodBefore(InvoiceStatus status, LocalDate date);

    List<Invoice> findByStatusInAndPeriodBefore(List<InvoiceStatus> unpaid, LocalDate startOfCurrentMonth);
}
