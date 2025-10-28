package ed.jkhapp.repository;

import ed.jkhapp.model.Invoice;
import ed.jkhapp.model.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByPersonalAccountIdOrderByPeriodDesc(Long accountId);
}
