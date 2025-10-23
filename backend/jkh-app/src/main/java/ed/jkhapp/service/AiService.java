package ed.jkhapp.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class AiService {
    private static final Logger logger = LoggerFactory.getLogger(AiService.class);

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper(); // Для работы с JSON

    @Value("${gemini.api.url}")
    private String apiUrl;
    @Value("${gemini.api.key}")
    private String apiKey;

    public String getCompletion(String userQuestion) {
        // --- 1. ВАША БАЗА ЗНАНИЙ ---
        String knowledgeBase = """
            - Категория 'Показания счётчиков':
              - Вопрос: Как передавать показания? Ответ: Показания необходимо передавать с 15 по 25 число каждого месяца через раздел "Передача показаний".
              - Вопрос: Что делать, если забыл передать показания? Ответ: Будет начислено по среднему, а в следующем месяце сделан перерасчет.
            - Категория 'Оплата':
              - Вопрос: Где найти квитанцию? Ответ: Все квитанции находятся в разделе "Счета". Там же можно оплатить онлайн.
            - Категория 'Заявки':
              - Вопрос: Как вызвать сантехника? Ответ: Создайте обращение в разделе "Заявки", опишите проблему и укажите удобное время.
            """; // <-- Добавьте сюда больше ваших FAQ

        // --- 2. СИСТЕМНАЯ ИНСТРУКЦИЯ (ПРОМПТ) ---
        String systemPrompt = """
            Ты — умный и вежливый помощник в системе ЖКХ "HomeHub".
            Отвечай на вопросы пользователей, основываясь ИСКЛЮЧИТЕЛЬНО на информации из предоставленного ниже текста.
            ПРАВИЛА:
            1. Не придумывай информацию. Если ответа нет в тексте, вежливо сообщи об этом и предложи создать обращение в разделе "Заявки".
            2. Отвечай коротко, по делу и дружелюбно.
            3. Не упоминай, что ты отвечаешь на основе текста. Говори так, будто ты сам это знаешь.
            4. Если вопрос не по теме ЖКХ, вежливо откажись отвечать.
            
            Информация для ответов:
            ---
            %s
            ---
            """.formatted(knowledgeBase);

        String finalQuery = systemPrompt + "\nВопрос пользователя: " + userQuestion;

        // --- ФОРМИРОВАНИЕ ЗАПРОСА С RestTemplate ---
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", finalQuery))))
        );

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        String fullUrl = apiUrl + "?key=" + apiKey;

        logger.info("--- AI SERVICE: Отправка СИНХРОННОГО запроса на URL: {}", apiUrl);

        try {
            // ОТПРАВЛЯЕМ ЗАПРОС И СРАЗУ ПОЛУЧАЕМ ОТВЕТ
            Map<String, Object> response = restTemplate.postForObject(fullUrl, entity, Map.class);
            logger.info("--- AI SERVICE: Получен успешный ответ от Google API.");
            return extractTextFromResponse(response);
        } catch (Exception e) {
            logger.error("--- AI SERVICE: КРИТИЧЕСКАЯ ОШИБКА ПРИ ЗАПРОСЕ К GOOGLE API!", e);
            return "Извините, произошла ошибка при обращении к ИИ.";
        }
    }

    private String extractTextFromResponse(Map<String, Object> response) {
        // Этот метод остается без изменений
        try {
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            return (String) parts.get(0).get("text");
        } catch (Exception e) {
            logger.error("--- AI SERVICE: Ошибка при разборе ответа.", e);
            return "Не удалось обработать ответ от ИИ.";
        }
    }
}