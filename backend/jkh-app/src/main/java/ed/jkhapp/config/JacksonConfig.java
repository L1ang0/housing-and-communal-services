package ed.jkhapp.config; // Укажите ваш пакет для конфигураций

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;

@Configuration
public class JacksonConfig {

    @Bean
    public ObjectMapper objectMapper(Jackson2ObjectMapperBuilder builder) {
        ObjectMapper objectMapper = builder.createXmlMapper(false).build();

        // Регистрируем модуль для поддержки Java 8 Date/Time API (LocalDateTime и т.д.)
        objectMapper.registerModule(new JavaTimeModule());

        // Говорим Jackson не преобразовывать даты в таймстемпы (числа), а оставлять их как строки
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        return objectMapper;
    }
}