// Путь: src/main/java/ed/jkhapp/service/SubscriptionService.java
package ed.jkhapp.service;

import ed.jkhapp.exception.BadRequestException;
import ed.jkhapp.model.Subscriber;
import ed.jkhapp.repository.SubscriberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SubscriptionService {

    private final SubscriberRepository subscriberRepository;
    private final EmailService emailService;

    public SubscriptionService(SubscriberRepository subscriberRepository, EmailService emailService) {
        this.subscriberRepository = subscriberRepository;
        this.emailService = emailService;
    }

    @Transactional
    public void subscribe(String email) {
        if (subscriberRepository.existsByEmail(email)) {
            throw new BadRequestException("Этот email уже подписан на рассылку.");
        }
        Subscriber subscriber = new Subscriber();
        subscriber.setEmail(email);
        subscriberRepository.save(subscriber);

        String subject = "Добро пожаловать в HomeHub!";
        String text = "Спасибо за подписку на нашу рассылку!\n\n"
                + "Вы будете получать уведомления о важных новостях и обновлениях.\n\n"
                + "С уважением,\n"
                + "Команда HomeHub";

        emailService.sendSimpleMessage(email, subject, text);
    }
}