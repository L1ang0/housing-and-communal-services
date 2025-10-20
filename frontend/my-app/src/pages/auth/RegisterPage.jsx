import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  TextField, Button, Alert, IconButton, InputAdornment, 
  Typography, Paper, Box, Divider 
} from '@mui/material';
import { 
  Visibility, VisibilityOff, Person as PersonIcon, 
  Email as EmailIcon, Lock as LockIcon, Phone as PhoneIcon,
  AccountCircle as AccountCircleIcon
} from '@mui/icons-material';
import { register } from "../../shared/api/auth";

export const RegisterPage = () => {
  // --- Обновляем состояние ---
  const [username, setUsername] = useState('');         // <-- ДОБАВЛЕНО: для логина
  const [fullName, setFullName] = useState('');         // <-- ПЕРЕИМЕНОВАНО: было 'name'
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');           // <-- ДОБАВЛЕНО: для сообщения об успехе
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
  
    if (password.length < 6) {
      setError('Пароль должен содержать не менее 6 символов');
      return;
    }
  
    try {
      const userData = { username, fullName, email, phone, password };
      await register(userData);
      
      // Вместо показа сообщения об успехе, сразу перенаправляем на страницу входа.
      // Мы можем передать специальное состояние, чтобы на странице входа показать сообщение.
      navigate('/auth/login', { state: { successMessage: 'Регистрация прошла успешно! Теперь вы можете войти.' } });
  
    } catch (err) {
      setError(err.message || 'Произошла ошибка при регистрации');
    }
  };

  return (
    // --- Используем тот же контейнер, что и на странице входа для единообразия ---
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
      <Paper elevation={6} sx={{ width: '100%', maxWidth: 500, p: 4, borderRadius: 2 }}>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          
          <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 700, color: 'primary.main' }}>
            Создание аккаунта
          </Typography>

          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}

          {/* --- Новое поле для username --- */}
          <TextField
            required fullWidth label="Имя пользователя (логин)"
            value={username} onChange={(e) => setUsername(e.target.value)}
            InputProps={{ startAdornment: (<InputAdornment position="start"><PersonIcon color="action" /></InputAdornment>), }}
          />

          {/* --- Поле для fullName --- */}
          <TextField
            required fullWidth label="Полное имя (ФИО)"
            value={fullName} onChange={(e) => setFullName(e.target.value)}
            InputProps={{ startAdornment: (<InputAdornment position="start"><AccountCircleIcon color="action" /></InputAdornment>), }}
          />

          <TextField
            required fullWidth label="Email" type="email"
            value={email} onChange={(e) => setEmail(e.target.value)}
            InputProps={{ startAdornment: (<InputAdornment position="start"><EmailIcon color="action" /></InputAdornment>), }}
          />
          
          <TextField
            required fullWidth label="Телефон"
            value={phone} onChange={(e) => setPhone(e.target.value)}
            InputProps={{ startAdornment: (<InputAdornment position="start"><PhoneIcon color="action" /></InputAdornment>), }}
          />
          
          <TextField
            required fullWidth label="Пароль"
            type={showPassword ? 'text' : 'password'}
            value={password} onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              startAdornment: (<InputAdornment position="start"><LockIcon color="action" /></InputAdornment>),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          
          <Button type="submit" fullWidth variant="contained" size="large" sx={{ mt: 2, py: 1.5 }}>
            Зарегистрироваться
          </Button>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="body1" align="center">
            Уже есть аккаунт?{' '}
            <Typography component={Link} to="/auth/login" sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}>
              Войти
            </Typography>
          </Typography>

        </Box>
      </Paper>
    </Box>
  );
};