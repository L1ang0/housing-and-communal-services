package ed.jkhapp.repository;

import ed.jkhapp.model.InvoiceLine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
// ИЗМЕНЕНИЕ: Интерфейс теперь работает с сущностью InvoiceLine
public interface InvoiceLineRepository extends JpaRepository<InvoiceLine, Long> {
}