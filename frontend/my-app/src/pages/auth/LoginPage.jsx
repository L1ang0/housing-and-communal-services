import React, { useState, useEffect } from 'react'; 
import { Link, useNavigate, useLocation } from 'react-router-dom'; 
import { 
  TextField, Button, Typography, Paper, Divider,
  InputAdornment, IconButton, Alert, Checkbox, 
  FormControlLabel, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import { 
  Person as PersonIcon, Lock as LockIcon,
  Visibility, VisibilityOff
} from '@mui/icons-material';
import { login as apiLogin, requestPasswordReset } from '../../shared/api/auth'; 
import Box from '@mui/material/Box';
import { useAuth } from '../../shared/hooks/useAuth'; 

// --- НАЧАЛО: НОВЫЙ КОМПОНЕНТ ДЛЯ ВОССТАНОВЛЕНИЯ ПАРОЛЯ ---
const ForgotPasswordDialog = ({ open, onClose }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
      try {
          setMessage('');
          setError('');
          const response = await requestPasswordReset(email);
          setMessage(response.message);
      } catch (err) {
          setError(err.response?.data?.message || 'Произошла ошибка.');
      }
  };

  // Сбрасываем состояние при закрытии
  const handleClose = () => {
      onClose();
      setTimeout(() => {
          setEmail('');
          setMessage('');
          setError('');
      }, 300); // Задержка для плавной анимации закрытия
  };

  return (
      <Dialog open={open} onClose={handleClose}>
          <DialogTitle>Восстановление пароля</DialogTitle>
          <DialogContent>
              <DialogContentText sx={{ mb: 2 }}>
                  Введите ваш email, который вы использовали при регистрации. Мы отправим на него ссылку для сброса пароля.
              </DialogContentText>
              {message && <Alert severity="success">{message}</Alert>}
              {error && <Alert severity="error">{error}</Alert>}
              {!message && ( // Скрываем поле ввода после успешной отправки
                  <TextField
                      autoFocus
                      margin="dense"
                      label="Email"
                      type="email"
                      fullWidth
                      variant="standard"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                  />
              )}
          </DialogContent>
          <DialogActions>
              <Button onClick={handleClose}>Отмена</Button>
              {!message && <Button onClick={handleSubmit}>Отправить</Button>}
          </DialogActions>
      </Dialog>
  );
};

export function LoginPage() {
  const { login } = useAuth(); // <-- Получаем функцию login из контекста
  const [username, setUsername] = useState(() => localStorage.getItem('rememberedUsername') || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => !!localStorage.getItem('rememberedUsername'));
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const successMessage = location.state?.successMessage;
  
  // Эффект, который запускается при изменении rememberMe или username
  useEffect(() => {
      if (rememberMe) {
          localStorage.setItem('rememberedUsername', username);
      } else {
          localStorage.removeItem('rememberedUsername');
      }
  }, [rememberMe, username]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await apiLogin({ username, password });
      
      // Если стоит галочка "Запомнить меня", сохраняем имя пользователя
      if (rememberMe) {
        localStorage.setItem('rememberedUsername', username);
      } else {
        // Если галочка снята, удаляем сохраненное имя
        localStorage.removeItem('rememberedUsername');
      }

      login(response.token); 
      navigate('/');

    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Произошла ошибка при входе";
      setError(errorMessage);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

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
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
             <FormControlLabel 
              control={<Checkbox checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />} 
              label="Запомнить меня"
            />
            {/* --- ИЗМЕНЕНИЕ ЗДЕСЬ: убираем to="#" и добавляем onClick --- */}
            <Typography 
                component={Link} 
                to="" // Путь to="" предотвратит перезагрузку, но onClick сработает
                onClick={(e) => { e.preventDefault(); setForgotPasswordOpen(true); }} // Открываем модальное окно
                sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' }, cursor: 'pointer' }}
            >
                Забыли пароль?
            </Typography>
          </Box>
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
      <ForgotPasswordDialog open={forgotPasswordOpen} onClose={() => setForgotPasswordOpen(false)} />
    </Box>
  );
}