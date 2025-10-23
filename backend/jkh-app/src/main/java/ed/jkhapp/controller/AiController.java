package ed.jkhapp.controller;

import ed.jkhapp.service.AiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/ai")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/ask")
    public ResponseEntity<Map<String, String>> askQuestion(@RequestBody Map<String, String> payload) {
        String question = payload.get("question");
        String answer = aiService.getCompletion(question);
        return ResponseEntity.ok(Map.of("answer", answer));
    }
}