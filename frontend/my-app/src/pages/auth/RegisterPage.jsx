import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  TextField, Button, Alert, IconButton, InputAdornment, 
  Typography, Paper, Box, Divider, LinearProgress, Grid
} from '@mui/material';
import { 
  Visibility, VisibilityOff, Person as PersonIcon, 
  Email as EmailIcon, Lock as LockIcon, Phone as PhoneIcon,
  AccountCircle as AccountCircleIcon, CheckCircle, Cancel
} from '@mui/icons-material';
import { register } from "../../shared/api/auth";

// --- КОМПОНЕНТЫ И ФУНКЦИИ ---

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
        <Box>
            <LinearProgress variant="determinate" value={progress} color={color} sx={{ height: 8, borderRadius: 2, mb: 1 }} />
            <Grid container spacing={1}>
                {requirements.map(req => (
                    <Grid item xs={6} key={req.text}>
                        <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', color: req.valid ? 'success.main' : 'text.secondary' }}>
                            {req.valid ? <CheckCircle sx={{ fontSize: 14, mr: 0.5 }} /> : <Cancel sx={{ fontSize: 14, mr: 0.5 }} />}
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
  // --- ИСПОЛЬЗУЕМ ЕДИНЫЙ ОБЪЕКТ СОСТОЯНИЯ ДЛЯ ФОРМЫ ---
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
  const navigate = useNavigate();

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
      if (checkPasswordStrength(value) < 4) error = 'Пароль слишком простой.';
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
      try {
        await register({
          username: values.username,
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          password: values.password
        });
        navigate('/auth/login', { state: { successMessage: 'Регистрация прошла успешно! Теперь вы можете войти.' } });
      } catch (err) {
        setApiError(err.response?.data?.message || err.message || 'Произошла ошибка при регистрации');
      }
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
      <Paper elevation={6} sx={{ width: '100%', maxWidth: 500, p: 4, borderRadius: 2 }}>
        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 700, color: 'primary.main' }}>
            Создание аккаунта
          </Typography>

          {apiError && <Alert severity="error">{apiError}</Alert>}

          <TextField required fullWidth label="Имя пользователя (логин)" name="username" value={values.username} onChange={handleChange} error={!!errors.username} helperText={errors.username} InputProps={{ startAdornment: (<InputAdornment position="start"><PersonIcon color="action" /></InputAdornment>) }} />
          <TextField required fullWidth label="Полное имя (ФИО)" name="fullName" value={values.fullName} onChange={handleChange} error={!!errors.fullName} helperText={errors.fullName} InputProps={{ startAdornment: (<InputAdornment position="start"><AccountCircleIcon color="action" /></InputAdornment>) }} />
          <TextField required fullWidth label="Email" type="email" name="email" value={values.email} onChange={handleChange} error={!!errors.email} helperText={errors.email} InputProps={{ startAdornment: (<InputAdornment position="start"><EmailIcon color="action" /></InputAdornment>) }} />
          <TextField required fullWidth label="Телефон" name="phone" value={values.phone} onChange={handleChange} error={!!errors.phone} helperText={errors.phone} InputProps={{ startAdornment: (<InputAdornment position="start"><PhoneIcon color="action" /></InputAdornment>) }} />
          <TextField 
            required fullWidth 
            label="Пароль" 
            name="password" 
            type={showPassword ? 'text' : 'password'} 
            value={values.password} 
            onChange={handleChange} 
            error={!!errors.password} 
            helperText={errors.password} 
            InputProps={{
              startAdornment: (<InputAdornment position="start"><LockIcon color="action" /></InputAdornment>),
              endAdornment: (<InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>)
            }} 
          />
          
          {/* Индикатор сложности пароля */}
          {values.password && <PasswordStrengthIndicator password={values.password} />}
          
          <TextField 
            required fullWidth 
            label="Подтвердите пароль" 
            name="confirmPassword" 
            type="password" 
            value={values.confirmPassword} 
            onChange={handleChange} 
            error={!!errors.confirmPassword} 
            helperText={errors.confirmPassword} 
            InputProps={{
              startAdornment: (<InputAdornment position="start"><LockIcon color="action" /></InputAdornment>),
              endAdornment: (<InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>)
            }}  
          />

          <Button type="submit" fullWidth variant="contained" size="large" sx={{ mt: 2, py: 1.5 }}>Зарегистрироваться</Button>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="body1" align="center">
            Уже есть аккаунт?{' '}
            <Link to="/auth/login" style={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}>
              Войти
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};