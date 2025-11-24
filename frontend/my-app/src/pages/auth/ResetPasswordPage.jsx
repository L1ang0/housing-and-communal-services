import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  TextField, Button, Typography, Paper, Box, Alert, 
  IconButton, InputAdornment, LinearProgress, Grid,
  useTheme, alpha
} from '@mui/material';
import { 
  Visibility, VisibilityOff, Lock as LockIcon, 
  CheckCircle, Cancel, Security as SecurityIcon
} from '@mui/icons-material';
import { resetPassword } from '../../shared/api/auth';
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

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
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

export function ResetPasswordPage() {
  const theme = useTheme();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [tokenError, setTokenError] = useState('');
  const navigate = useNavigate();

  // Проверка токена при загрузке
  useEffect(() => {
    if (!token) {
      setTokenError('Токен для сброса пароля отсутствует. Пожалуйста, перейдите по ссылке из письма.');
    }
  }, [token]);

  // Валидация поля
  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'password':
        if (!value) {
          error = 'Пароль обязателен.';
        } else if (value.length < 8) {
          error = 'Пароль должен быть не менее 8 символов.';
        } else if (checkPasswordStrength(value) < 3) {
          error = 'Пароль слишком простой.';
        }
        break;
        
      case 'confirmPassword':
        if (!value) {
          error = 'Подтверждение пароля обязательно.';
        } else if (formData.password !== value) {
          error = 'Пароли не совпадают.';
        }
        break;
        
      default:
        break;
    }
    
    return error;
  };

  // Обработчик изменения полей
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Валидация на лету
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  // Валидация всей формы
  const validateForm = () => {
    const newErrors = {};
    
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    
    if (!token) {
      setTokenError('Токен для сброса пароля отсутствует.');
      return;
    }
    
    if (!validateForm()) {
      // Анимация тряски при ошибках
      const form = e.target;
      form.style.animation = `${shake} 0.5s ease-in-out`;
      setTimeout(() => form.style.animation = '', 500);
      return;
    }

    setIsLoading(true);
    try {
      const response = await resetPassword(token, formData.password);
      setSuccess(response.message + " Вы будете перенаправлены на страницу входа через 5 секунд.");
      setTimeout(() => navigate('/auth/login'), 5000);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Произошла ошибка при сбросе пароля.');
    } finally {
      setIsLoading(false);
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
        background: 'linear-gradient(135deg, #fff5f5 0%, #f0f8ff 100%)',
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
          {/* Заголовок с иконкой */}
          <Box sx={{ textAlign: 'center', mb: 3 }}>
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
              <SecurityIcon sx={{ fontSize: 35, color: 'white' }} />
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
              Сброс пароля
            </Typography>
            
            <Typography 
              variant="body1" 
              sx={{ 
                color: 'text.secondary',
                lineHeight: 1.6,
              }}
            >
              Введите новый пароль для вашей учетной записи
            </Typography>
          </Box>

          {/* Сообщения об ошибках и успехе */}
          {(tokenError || apiError) && (
            <Alert 
              severity="error" 
              sx={{ 
                borderRadius: 2,
                mb: 2,
              }}
            >
              {tokenError || apiError}
            </Alert>
          )}
          
          {success && (
            <Alert 
              severity="success" 
              sx={{ 
                borderRadius: 2,
                mb: 2,
              }}
            >
              {success}
            </Alert>
          )}

          {!success && !tokenError && (
            <Box 
              component="form" 
              onSubmit={handleSubmit} 
              sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: 3 
              }}
            >
              <TextField 
                required 
                fullWidth 
                label="Новый пароль" 
                name="password" 
                type={showPassword ? 'text' : 'password'} 
                value={formData.password} 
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
              {formData.password && <PasswordStrengthIndicator password={formData.password} />}
              
              <TextField 
                required 
                fullWidth 
                label="Подтвердите новый пароль" 
                name="confirmPassword" 
                type="password" 
                value={formData.confirmPassword} 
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
                  mt: 1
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
                  'Изменить пароль'
                )}
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
}