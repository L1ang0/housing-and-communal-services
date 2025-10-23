import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { TextField, Button, Typography, Paper, Box, Alert } from '@mui/material';
import { resetPassword } from '../../shared/api/auth';

export function ResetPasswordPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token'); // Получаем токен из URL
    
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!token) {
            setError('Токен для сброса пароля отсутствует. Пожалуйста, перейдите по ссылке из письма.');
            return;
        }
        if (password.length < 8) {
            setError('Пароль должен быть не менее 8 символов.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Пароли не совпадают.');
            return;
        }

        try {
            const response = await resetPassword(token, password);
            setSuccess(response.message + " Вы будете перенаправлены на страницу входа через 5 секунд.");
            setTimeout(() => navigate('/auth/login'), 5000);
        } catch (err) {
            setError(err.response?.data?.message || 'Произошла ошибка при сбросе пароля.');
        }
    };
    
    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <Paper elevation={6} sx={{ p: 4, width: '100%', maxWidth: 450 }}>
                <Typography variant="h4" align="center" gutterBottom>Сброс пароля</Typography>
                {error && <Alert severity="error" sx={{mb: 2}}>{error}</Alert>}
                {success && <Alert severity="success" sx={{mb: 2}}>{success}</Alert>}
                
                {!success && (
                    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                        <TextField required fullWidth label="Новый пароль" type="password" value={password} onChange={e => setPassword(e.target.value)} />
                        <TextField required fullWidth label="Подтвердите новый пароль" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                        <Button type="submit" variant="contained" size="large" fullWidth>Изменить пароль</Button>
                    </Box>
                )}
            </Paper>
        </Box>
    );
}