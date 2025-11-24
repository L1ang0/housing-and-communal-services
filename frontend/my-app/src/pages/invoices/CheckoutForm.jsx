import React, { useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { Box, Button, CircularProgress, Typography, Alert } from '@mui/material';

const CheckoutForm = ({ clientSecret, onSuccess, onCancel, amount }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!stripe || !elements) return;

        setProcessing(true);
        setError(null);

        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
            payment_method: { card: elements.getElement(CardElement) },
        });

        if (error) {
            setError(error.message || 'Произошла неизвестная ошибка');
            setProcessing(false);
        } else if (paymentIntent.status === 'succeeded') {
            onSuccess();
        } else {
            setError('Платеж не был завершен. Попробуйте снова.');
            setProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <Typography variant="h6" gutterBottom>Оплата счета на сумму {amount.toFixed(2)} BYN</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Введите данные вашей карты. Платеж безопасен.</Typography>
            <Box sx={{ p: 2, border: '1px solid #ddd', borderRadius: 2, mb: 2 }}>
                <CardElement options={{ style: { base: { fontSize: '16px', color: '#424770', '::placeholder': { color: '#aab7c4' } } } }} />
            </Box>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                <Button onClick={onCancel} disabled={processing}>Отмена</Button>
                <Button type="submit" variant="contained" disabled={!stripe || processing}>
                    {processing ? <CircularProgress size={24} /> : `Оплатить ${amount.toFixed(2)} BYN`}
                </Button>
            </Box>
        </form>
    );
};

export default CheckoutForm;