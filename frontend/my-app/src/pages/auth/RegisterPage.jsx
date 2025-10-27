import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  TextField, Button, Alert, IconButton, InputAdornment, 
  Typography, Paper, Box, Divider, LinearProgress, Grid,
  useTheme,
  alpha
} from '@mui/material';
import { 
  Visibility, VisibilityOff, Person as PersonIcon, 
  Email as EmailIcon, Lock as LockIcon, Phone as PhoneIcon,
  AccountCircle as AccountCircleIcon, CheckCircle, Cancel
} from '@mui/icons-material';
import { register } from "../../shared/api/auth";
import { keyframes } from '@emotion/react';

// Анимации
const slideUp = keyframes`
  0% { 
    opacity: 0;
    transform: translateY(30px);
  }
  100% { 
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

// Функция для оценки сложности пароля
const checkPasswordStrength = (password) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
};

// Компонент для отображения требований к паролю
const PasswordStrengthIndicator = ({ password }) => {
    const strength = checkPasswordStrength(password);
    const requirements = [
        { text: "8+ символов", valid: password.length >= 8 },
        { text: "Заглавная буква", valid: /[A-Z]/.test(password) },
        { text: "Строчная буква", valid: /[a-z]/.test(password) },
        { text: "Цифра", valid: /[0-9]/.test(password) },
        { text: "Спецсимвол", valid: /[^A-Za-z0-9]/.test(password) },
    ];
    const progress = (strength / requirements.length) * 100;
    const color = progress < 40 ? 'error' : progress < 80 ? 'warning' : 'success';

    return (
        <Box sx={{ mt: 1 }}>
            <LinearProgress 
              variant="determinate" 
              value={progress} 
              color={color} 
              sx={{ 
                height: 6, 
                borderRadius: 3,
                mb: 2,
                backgroundColor: alpha('#000', 0.1)
              }} 
            />
            <Grid container spacing={1}>
                {requirements.map(req => (
                    <Grid item xs={6} key={req.text}>
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            color: req.valid ? 'success.main' : 'text.secondary',
                            fontSize: '0.75rem'
                          }}
                        >
                            {req.valid ? 
                              <CheckCircle sx={{ fontSize: 14, mr: 0.5 }} /> : 
                              <Cancel sx={{ fontSize: 14, mr: 0.5 }} />
                            }
                            {req.text}
                        </Typography>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
};

// --- ГЛАВНЫЙ КОМПОНЕНТ СТРАНИЦЫ ---
export const RegisterPage = () => {
  const theme = useTheme();
  const [values, setValues] = useState({
    username: '',
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Скрываем горизонтальный скролл
  useEffect(() => {
    document.body.style.overflowX = 'hidden';
    return () => {
      document.body.style.overflowX = 'auto';
    };
  }, []);

  // Функция для валидации одного поля
  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'username':
        if (!value) error = 'Имя пользователя обязательно.';
        else if (value.length < 5) error = 'Имя пользователя должно быть не менее 5 символов.';
        else if (!/^[a-zA-Z0-9_]+$/.test(value)) error = 'Только латинские буквы, цифры и _';
        break;
      case 'fullName':
        if (!value) error = 'Полное имя обязательно.';
        else if (!/^[а-яА-ЯёЁa-zA-Z\s-]+$/.test(value)) error = 'ФИО может содержать только буквы, пробелы и дефисы.';
        break;
      case 'email':
        if (!value) error = 'Email обязателен.';
        else if (!/\S+@\S+\.\S+/.test(value)) error = 'Введите корректный email.';
        break;
      case 'phone':
        if (!value) {
          error = 'Телефон обязателен.';
        } else if (value.length < 10) {
          error = 'Номер телефона слишком короткий (минимум 10 символов).';
        } else if (value.length > 15) {
          error = 'Номер телефона слишком длинный (максимум 15 символов).';
        } else if (!/^\+?\d{10,15}$/.test(value.replace(/[\s-()]/g, ''))) {
          error = 'Неверный формат номера (допустимы цифры, +, -, (, )).';
        }
        break;
      case 'password':
        if (checkPasswordStrength(values.password) < 4) error = 'Пароль слишком простой.';
        break;
      case 'confirmPassword':
        if (values.password !== value) error = 'Пароли не совпадают.';
        break;
      default:
        break;
    }
    return error;
  };

  // Единый обработчик для всех полей, с валидацией "на лету"
  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    
    // Проверяем поле сразу после изменения
    const error = validateField(name, value);
    setErrors(prevErrors => ({ ...prevErrors, [name]: error }));
  };

  // Валидация всей формы перед отправкой
  const validateForm = () => {
    let tempErrors = {};
    Object.keys(values).forEach(key => {
        const error = validateField(key, values[key]);
        if (error) tempErrors[key] = error;
    });
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (validateForm()) {
      setIsLoading(true);
      try {
        await register({
          username: values.username,
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          password: values.password
        });
        setIsLoading(false);
        navigate('/auth/login', { state: { successMessage: 'Регистрация прошла успешно! Теперь вы можете войти.' } });
      } catch (err) {
        setIsLoading(false);
        setApiError(err.response?.data?.message || err.message || 'Произошла ошибка при регистрации');
      }
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Box
      sx={{
        width: '100vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        background: 'linear-gradient(135deg, #faffff 0%, #a6cdf2 100%)',
        minHeight: '100vh',
        py: { xs: 4, md: 8 },
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
        }
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          p: 2,
          position: 'relative',
          zIndex: 2,
        }}
      >
        <Paper
          elevation={16}
          sx={{
            width: '100%',
            maxWidth: 500,
            p: 4,
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            position: 'relative',
            transform: 'translateY(0)',
            animation: `${slideUp} 0.8s ease-out`,
            '&:hover': {
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
            }
          }}
        >
          <Box 
            component="form" 
            noValidate 
            onSubmit={handleSubmit} 
            sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: 2.5 
            }}
          >
            {/* Заголовок с иконкой */}
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <Box
                sx={{
                  width: 70,
                  height: 70,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #1976d2 0%, #115293 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  animation: `${pulse} 3s infinite`,
                }}
              >
                <PersonIcon sx={{ fontSize: 35, color: 'white' }} />
              </Box>
              <Typography 
                variant="h4" 
                gutterBottom
                sx={{ 
                  fontWeight: 700,
                  color: theme.palette.primary.main,
                  mb: 1,
                }}
              >
                Создание аккаунта
              </Typography>
              
              <Typography 
                variant="body1" 
                sx={{ 
                  color: 'text.secondary',
                }}
              >
                Заполните форму для регистрации
              </Typography>
            </Box>

            {apiError && (
              <Alert 
                severity="error" 
                sx={{ 
                  borderRadius: 2,
                }}
              >
                {apiError}
              </Alert>
            )}

            <TextField 
              required 
              fullWidth 
              label="Имя пользователя (логин)" 
              name="username" 
              value={values.username} 
              onChange={handleChange} 
              error={!!errors.username} 
              helperText={errors.username} 
              InputProps={{ 
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon color="action" />
                  </InputAdornment>
                ) 
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                  },
                  '&.Mui-focused': {
                    transform: 'translateY(-1px)',
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                  }
                }
              }}
            />

            <TextField 
              required 
              fullWidth 
              label="Полное имя (ФИО)" 
              name="fullName" 
              value={values.fullName} 
              onChange={handleChange} 
              error={!!errors.fullName} 
              helperText={errors.fullName} 
              InputProps={{ 
                startAdornment: (
                  <InputAdornment position="start">
                    <AccountCircleIcon color="action" />
                  </InputAdornment>
                ) 
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                  },
                  '&.Mui-focused': {
                    transform: 'translateY(-1px)',
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                  }
                }
              }}
            />

            <TextField 
              required 
              fullWidth 
              label="Email" 
              type="email" 
              name="email" 
              value={values.email} 
              onChange={handleChange} 
              error={!!errors.email} 
              helperText={errors.email} 
              InputProps={{ 
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon color="action" />
                  </InputAdornment>
                ) 
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                  },
                  '&.Mui-focused': {
                    transform: 'translateY(-1px)',
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                  }
                }
              }}
            />

            <TextField 
              required 
              fullWidth 
              label="Телефон" 
              name="phone" 
              value={values.phone} 
              onChange={handleChange} 
              error={!!errors.phone} 
              helperText={errors.phone} 
              InputProps={{ 
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIcon color="action" />
                  </InputAdornment>
                ) 
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                  },
                  '&.Mui-focused': {
                    transform: 'translateY(-1px)',
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                  }
                }
              }}
            />

            <TextField 
              required 
              fullWidth 
              label="Пароль" 
              name="password" 
              type={showPassword ? 'text' : 'password'} 
              value={values.password} 
              onChange={handleChange} 
              error={!!errors.password} 
              helperText={errors.password} 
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
                      sx={{
                        transition: 'transform 0.2s ease',
                        '&:hover': {
                          transform: 'scale(1.1)',
                        }
                      }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                  },
                  '&.Mui-focused': {
                    transform: 'translateY(-1px)',
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                  }
                }
              }}
            />
            
            {/* Индикатор сложности пароля */}
            {values.password && <PasswordStrengthIndicator password={values.password} />}
            
            <TextField 
              required 
              fullWidth 
              label="Подтвердите пароль" 
              name="confirmPassword" 
              type="password" 
              value={values.confirmPassword} 
              onChange={handleChange} 
              error={!!errors.confirmPassword} 
              helperText={errors.confirmPassword} 
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon color="action" />
                  </InputAdornment>
                )
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                  },
                  '&.Mui-focused': {
                    transform: 'translateY(-1px)',
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                  }
                }
              }}
            />

            <Button 
              type="submit" 
              fullWidth 
              variant="contained" 
              size="large" 
              disabled={isLoading}
              sx={{
                py: 1.5,
                borderRadius: 2,
                fontSize: '1rem',
                fontWeight: 600,
                textTransform: 'none',
                background: 'linear-gradient(135deg, #1976d2 0%, #115293 100%)',
                boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                  transform: 'translateY(-1px)',
                  boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)',
                  background: 'linear-gradient(135deg, #1565c0 0%, #0d47a1 100%)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
                mt: 2
              }}
            >
              {isLoading ? (
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    border: '2px solid transparent',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }}
                />
              ) : (
                'Зарегистрироваться'
              )}
            </Button>
            
            <Divider sx={{ my: 2 }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: 'text.secondary',
                  px: 2,
                  background: 'rgba(255, 255, 255, 0.95)',
                }}
              >
                или
              </Typography>
            </Divider>
            
            <Typography 
              variant="body1" 
              align="center"
              sx={{ 
                color: 'text.secondary',
              }}
            >
              Уже есть аккаунт?{' '}
              <Typography 
                component={Link}
                to="/auth/login"
                sx={{ 
                  color: 'primary.main',
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    color: '#115293',
                    textDecoration: 'underline',
                  }
                }}
              >
                Войти
              </Typography>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};