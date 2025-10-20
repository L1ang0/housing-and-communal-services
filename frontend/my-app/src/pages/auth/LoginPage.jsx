import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  TextField, Button, Typography, Paper, Divider,
  InputAdornment, IconButton, Alert
} from '@mui/material';
import { 
  Person as PersonIcon, Lock as LockIcon,
  Visibility, VisibilityOff
} from '@mui/icons-material';
import { login as apiLogin } from '../../shared/api/auth'; // Переименовали импорт
import Box from '@mui/material/Box';
import { useAuth } from '../../shared/hooks/useAuth'; // <-- Импортируем наш новый хук

export function LoginPage() {
  const { login } = useAuth(); // <-- Получаем функцию login из контекста
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await apiLogin({ username, password });
      
      // Вызываем функцию из контекста, передавая ей токен
      login(response.token); 
      
      // Перенаправляем пользователя на главную страницу
      navigate('/');

    } catch (err) {
      const errorMessage = err.response?.data?.message 
                                 // Если его нет, берем общее сообщение об ошибке
                                 || err.message 
                                 // Если и его нет, показываем стандартный текст
                                 || "Произошла ошибка при входе";
            setError(errorMessage);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // ... остальная часть JSX-кода остается без изменений
  // ... (скопируйте сюда всю вашу верстку из предыдущей версии файла)
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        p: 2
      }}
    >
      <Paper
        elevation={6}
        sx={{
          width: '100%',
          maxWidth: 450,
          p: 4,
          borderRadius: 2,
          bgcolor: 'background.paper'
        }}
      >
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <Typography 
            variant="h4" 
            align="center" 
            gutterBottom
            sx={{ 
              fontWeight: 700,
              color: 'primary.main'
            }}
          >
            Добро пожаловать
          </Typography>
          
          <Typography 
            variant="body1" 
            align="center" 
            sx={{ mb: 3, color: 'text.secondary' }}
          >
            Войдите в свой аккаунт
          </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <TextField
            fullWidth
            label="Имя пользователя"
            variant="outlined"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ mt: 2 }}
          />

          <TextField
            fullWidth
            label="Пароль"
            type={showPassword ? 'text' : 'password'}
            variant="outlined"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={togglePasswordVisibility}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            sx={{
              py: 1.5,
              borderRadius: 1,
              fontSize: '1rem',
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: 'none',
              '&:hover': {
                boxShadow: 'none'
              }
            }}
          >
            Войти
          </Button>

          <Divider sx={{ my: 2 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              или
            </Typography>
          </Divider>

          <Typography 
            variant="body1" 
            align="center"
            sx={{ color: 'text.secondary' }}
          >
            Нет аккаунта?{' '}
            <Typography 
              component={Link}
              to="/auth/register"
              sx={{ 
                color: 'primary.main',
                fontWeight: 600,
                textDecoration: 'none',
                '&:hover': {
                  textDecoration: 'underline'
                }
              }}
            >
              Зарегистрируйтесь
            </Typography>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}