package ed.jkhapp.service;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import ed.jkhapp.model.Invoice;
import ed.jkhapp.model.InvoiceLine;
import ed.jkhapp.model.ResidentialUnit;
import ed.jkhapp.model.User;
import org.springframework.stereotype.Service;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import com.itextpdf.io.font.PdfEncodings;

@Service
public class PdfGenerationService {

    public static final String FONT = "src/main/resources/fonts/DejaVuSans.ttf";

    public ByteArrayInputStream generateInvoicePdf(Invoice invoice) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(out);
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf, PageSize.A4);

        PdfFont font = PdfFontFactory.createFont(FONT, PdfEncodings.IDENTITY_H, PdfFontFactory.EmbeddingStrategy.PREFER_EMBEDDED);
        document.setFont(font);

        User owner = invoice.getPersonalAccount().getOwner();
        ResidentialUnit unit = invoice.getPersonalAccount().getResidentialUnit();

        document.add(new Paragraph("Квитанция на оплату жилищно-коммунальных услуг")
                .setFontSize(20).setBold().setTextAlignment(TextAlignment.CENTER));

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("LLLL yyyy", new Locale("ru"));
        document.add(new Paragraph("за " + invoice.getPeriod().format(formatter))
                .setFontSize(16).setTextAlignment(TextAlignment.CENTER).setMarginBottom(20));

        document.add(new Paragraph("Плательщик: " + owner.getFullName()));
        document.add(new Paragraph("Адрес: " + unit.getAddress() + (unit.getApartmentNumber() != null ? ", " + unit.getApartmentNumber() : "")));
        document.add(new Paragraph("Лицевой счет: " + invoice.getPersonalAccount().getAccountNumber()).setMarginBottom(20));

        Table table = new Table(UnitValue.createPercentArray(new float[]{4, 2, 2, 2}));
        table.setWidth(UnitValue.createPercentValue(100));

        table.addHeaderCell(new Cell().add(new Paragraph("Услуга")).setBackgroundColor(ColorConstants.LIGHT_GRAY).setBold());
        table.addHeaderCell(new Cell().add(new Paragraph("Потребление")).setTextAlignment(TextAlignment.RIGHT).setBackgroundColor(ColorConstants.LIGHT_GRAY).setBold());
        table.addHeaderCell(new Cell().add(new Paragraph("Тариф")).setTextAlignment(TextAlignment.RIGHT).setBackgroundColor(ColorConstants.LIGHT_GRAY).setBold());
        table.addHeaderCell(new Cell().add(new Paragraph("Сумма (BYN)")).setTextAlignment(TextAlignment.RIGHT).setBackgroundColor(ColorConstants.LIGHT_GRAY).setBold());

        for (InvoiceLine line : invoice.getInvoiceLines()) {
            table.addCell(line.getServiceType().getName());
            table.addCell(new Cell().add(new Paragraph(line.getConsumption() + " " + line.getTariff().getUnitOfMeasurement())).setTextAlignment(TextAlignment.RIGHT));
            table.addCell(new Cell().add(new Paragraph(line.getTariff().getPrice().toString())).setTextAlignment(TextAlignment.RIGHT));
            table.addCell(new Cell().add(new Paragraph(line.getAmount().toString())).setTextAlignment(TextAlignment.RIGHT).setBold());
        }

        document.add(table);

        document.add(new Paragraph("Итого к оплате: " + invoice.getTotalAmount().toString() + " BYN")
                .setFontSize(14).setBold().setTextAlignment(TextAlignment.RIGHT).setMarginTop(20));

        document.close();
        return new ByteArrayInputStream(out.toByteArray());
    }
}