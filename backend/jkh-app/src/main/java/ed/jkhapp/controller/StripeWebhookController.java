package ed.jkhapp.controller;

import com.google.gson.JsonSyntaxException;
import com.stripe.exception.EventDataObjectDeserializationException;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.*;
import com.stripe.net.Webhook;
import ed.jkhapp.service.PaymentConfirmationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/stripe")
public class StripeWebhookController {

    private static final Logger log = LoggerFactory.getLogger(StripeWebhookController.class);

    @Value("${stripe.webhook.secret}")
    private String webhookSecret;
    @Value("${stripe.api.secret-key}")
    private String stripeApiKey;

    private final PaymentConfirmationService paymentConfirmationService;

    public StripeWebhookController(PaymentConfirmationService paymentConfirmationService) {
        this.paymentConfirmationService = paymentConfirmationService;
    }

    @PostMapping("/events")
    public ResponseEntity<String> handleStripeEvent(@RequestBody String payload, @RequestHeader("Stripe-Signature") String sigHeader) throws EventDataObjectDeserializationException {
        if (sigHeader == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Missing Stripe-Signature header");
        }

        Event event;
        try {
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (JsonSyntaxException | SignatureVerificationException e) {
            log.error("! Webhook error", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Webhook error");
        }

        StripeObject stripeObject = event.getDataObjectDeserializer().deserializeUnsafe();

        switch (event.getType()) {
            case "payment_intent.succeeded":
                PaymentIntent paymentIntent = null;

                if (stripeObject instanceof PaymentIntent) {
                    paymentIntent = (PaymentIntent) stripeObject;
                } else if (stripeObject instanceof Charge) {
                    String paymentIntentId = ((Charge) stripeObject).getPaymentIntent();
                    if (paymentIntentId != null) {
                        try {
                            log.info("Event is Charge, retrieving associated PaymentIntent {}...", paymentIntentId);
                            paymentIntent = PaymentIntent.retrieve(paymentIntentId);
                        } catch (StripeException e) {
                            log.error("!!! Failed to retrieve PaymentIntent {} from Charge", paymentIntentId, e);
                        }
                    }
                }

                if (paymentIntent != null) {
                    log.info("✅ PaymentIntent {} succeeded. Calling confirmation service.", paymentIntent.getId());
                    paymentConfirmationService.handlePaymentSucceeded(paymentIntent);
                } else {
                    log.error("!!! Could not extract PaymentIntent from 'payment_intent.succeeded' event. StripeObject class: {}", stripeObject.getClass().getName());
                }
                break;
            default:
                log.info("-> Received and ignored unhandled event type: {}", event.getType());
        }

        return ResponseEntity.ok("Received");
    }
}