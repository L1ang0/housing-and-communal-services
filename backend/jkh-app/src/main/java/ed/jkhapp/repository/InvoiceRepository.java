package ed.jkhapp.repository;

import ed.jkhapp.model.Invoice;
import ed.jkhapp.model.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    /**
     * Находит все квитанции для конкретного лицевого счета, отсортированные по дате (сначала новые).
     * @param accountId ID лицевого счета.
     * @return Список квитанций.
     */
    List<Invoice> findByAccount_IdOrderByPeriodStartDesc(Long accountId);

    /**
     * Находит все квитанции для лицевого счета с определенным статусом.
     * @param accountId ID лицевого счета.
     * @param status Статус квитанции.
     * @return Список квитанций.
     */
    List<Invoice> findByAccount_IdAndStatus(Long accountId, InvoiceStatus status);
}
