import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Container, 
  Box, 
  Typography, 
  Paper, 
  Button, 
  TextField, 
  CircularProgress, 
  Alert, 
  IconButton, 
  Divider, 
  Grid, 
  Tooltip,
  Card,
  CardContent,
  Avatar,
  InputAdornment, LinearProgress, Snackbar, Slide
} from '@mui/material';
import { 
  ArrowBack as ArrowBackIcon, 
  Save as SaveIcon, 
  Cancel as CancelIcon, 
  AccountCircle as AccountCircleIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PhotoCamera as PhotoCameraIcon,
  Visibility, VisibilityOff, CheckCircle, VpnKey as VpnKeyIcon, Lock as LockIcon
} from '@mui/icons-material';
import { getCurrentUser, updateCurrentUser, uploadAvatar, deleteAvatar, changePassword } from '../../shared/api/users';
import { useAuth } from '../../shared/hooks/useAuth'; 
import { keyframes } from '@emotion/react';

const checkPasswordStrength = (password) => {
  let score = 0;
  if (!password) return 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
};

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
          <LinearProgress variant="determinate" value={progress} color={color} sx={{ height: 6, borderRadius: 3, mb: 1 }} />
          <Grid container spacing={1}>
              {requirements.map(req => (
                  <Grid item xs={12} sm={6} key={req.text}>
                      <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', color: req.valid ? 'success.main' : 'text.secondary' }}>
                          {req.valid ? <CheckCircle sx={{ fontSize: 14, mr: 0.5 }} /> : <CancelIcon sx={{ fontSize: 14, mr: 0.5 }} />}
                          {req.text}
                      </Typography>
                  </Grid>
              ))}
          </Grid>
      </Box>
  );
};


export function MyProfileEditPage() {
  const navigate = useNavigate();
  const { updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '' });
  const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  
  const [apiError, setApiError] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [showPassword, setShowPassword] = useState(false);
  const fileInputRef = React.useRef(null);
  
  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
};

const handlePasswordChange = (e) => {
  const { name, value } = e.target;
  setPasswordData(prev => ({ ...prev, [name]: value }));
};

const validatePasswordForm = () => {
  let tempErrors = {};
  if (!passwordData.oldPassword) tempErrors.oldPassword = "Текущий пароль обязателен.";
  if (checkPasswordStrength(passwordData.newPassword) < 4) tempErrors.newPassword = "Новый пароль слишком простой.";
  if (passwordData.newPassword !== passwordData.confirmPassword) tempErrors.confirmPassword = "Пароли не совпадают.";
  
  setPasswordErrors(tempErrors);
  return Object.keys(tempErrors).length === 0;
};

const handlePasswordSubmit = async (e) => {
  e.preventDefault();
  setApiError(null);
  if (!validatePasswordForm()) return;
  
  setPasswordSaving(true);
  try {
    const response = await changePassword({ oldPassword: passwordData.oldPassword, newPassword: passwordData.newPassword });
    setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setPasswordErrors({});
    showSnackbar(response.data.message || 'Пароль успешно изменен!', 'success');
  } catch (err) {
    setApiError(err.response?.data?.message || 'Ошибка при смене пароля.');
  } finally {
    setPasswordSaving(false);
  }
};

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const data = await getCurrentUser();
        setFormData({
          fullName: data.fullName || '',
          email: data.email || '',
          phone: data.phone || '',
        });
        setAvatarUrl(data.avatarUrl);
      } catch (err) {
        setApiError(err.message || 'Не удалось загрузить данные');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const response = await uploadAvatar(file);
      const newAvatarUrl = response.data.avatarUrl;
      setAvatarUrl(newAvatarUrl);
      updateUser({ avatarUrl: newAvatarUrl });
    } catch (err) {
      setApiError(err.message || 'Ошибка загрузки аватара');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Проверяем поле сразу после изменения
    const error = validateField(name, value);
    setErrors(prevErrors => ({ ...prevErrors, [name]: error }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    if (!validateForm()) return;
    
    setSaving(true);
    try {
      await updateCurrentUser(formData);
      navigate('/profile');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Ошибка при сохранении');
    } finally {
      setSaving(false);
    }
  };


  const handleAvatarReset = async () => {
    try {
      await deleteAvatar();
      setAvatarUrl(null);
      updateUser({ avatarUrl: null });
    } catch (err) {
      setApiError(err.message || 'Ошибка сброса аватара');
    }
  };

  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'fullName':
        if (!value) error = 'Полное имя обязательно.';
        else if (!/^[а-яА-ЯёЁa-zA-Z\s-]+$/.test(value)) error = 'ФИО может содержать только буквы, пробелы и дефисы.';
        break;
      case 'email':
        if (!value) error = 'Email обязателен.';
        else if (!/\S+@\S+\.\S+/.test(value)) error = 'Введите корректный email.';
        break;
      case 'phone':
        // Телефон не обязателен, но если он введен, то должен быть корректным
        if (value) {
            if (value.length < 10) {
              error = 'Номер телефона слишком короткий (минимум 10 символов).';
            } else if (value.length > 15) {
              error = 'Номер телефона слишком длинный (максимум 15 символов).';
            } else if (!/^\+?\d{10,15}$/.test(value.replace(/[\s-()]/g, ''))) {
              error = 'Неверный формат номера (допустимы цифры, +, -, (, )).';
            }
        }
        break;
      default:
        break;
    }
    return error;
  };

  const validateForm = () => {
    let tempErrors = {};
    Object.keys(formData).forEach(key => {
        const error = validateField(key, formData[key]);
        if (error) tempErrors[key] = error;
    });
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="60vh"
        sx={{

        }}
      >
        <CircularProgress 
          size={60} 
          sx={{ 
            color: '#1976d2',
            animation: 'pulse 2s ease-in-out infinite',
            '@keyframes pulse': {
              '0%': { transform: 'scale(1)', opacity: 1 },
              '50%': { transform: 'scale(1.1)', opacity: 0.7 },
              '100%': { transform: 'scale(1)', opacity: 1 },
            }
          }} 
        />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        
        py: 4,
      }}
    >
      <Container maxWidth="md">
        {/* Заголовок */}
        <Box display="flex" alignItems="center" mb={4}>
          <Tooltip title="Вернуться назад">
            <IconButton 
              onClick={() => navigate(-1)} 
              sx={{ 
                mr: 2,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                '&:hover': {
                  backgroundColor: 'white',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              <ArrowBackIcon sx={{ color: '#1976d2' }} />
            </IconButton>
          </Tooltip>
          <Typography 
            variant="h3" 
            component="h1" 
            sx={{ 
              color: '#1565c0',
              fontWeight: 'bold',
              textShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            Редактирование профиля
          </Typography>
        </Box>

        <Paper 
          component="form" 
          onSubmit={handleSubmit}
          sx={{ 
            p: 4,
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            borderRadius: 3,
            boxShadow: '0 8px 32px rgba(33, 150, 243, 0.2)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #42a5f5, #1976d2, #1565c0)',
            }
          }}
        >
          {/* Секция аватара */}
          <Card 
            sx={{ 
              mb: 4,
              background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
              border: '1px solid rgba(33, 150, 243, 0.3)',
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(33, 150, 243, 0.15)',
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" alignItems="center" gap={4} flexWrap="wrap">
                <Box sx={{ position: 'relative' }}>
                  <Tooltip title="Нажмите, чтобы изменить аватар">
                    <IconButton 
                      onClick={handleAvatarClick}
                      sx={{ 
                        p: 0,
                        '&:hover': {
                          transform: 'scale(1.05)',
                        },
                        transition: 'transform 0.3s ease',
                      }}
                    >
                      <Avatar 
                        src={`http://localhost:8080${avatarUrl}`} 
                        sx={{ 
                          width: 100, 
                          height: 100,
                          border: '3px solid white',
                          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                        }}
                      >
                        <AccountCircleIcon sx={{ fontSize: 60, color: '#1976d2' }} />
                      </Avatar>
                    </IconButton>
                  </Tooltip>

                </Box>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  accept="image/png, image/jpeg"
                />

                <Box sx={{ flex: 1 }}>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      color: '#1565c0',
                      fontWeight: 'bold',
                      mb: 1,
                    }}
                  >
                    {formData.fullName}
                  </Typography>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      color: '#1976d2',
                      opacity: 0.8,
                    }}
                  >
                    {formData.email}
                  </Typography>
                  
                  {avatarUrl && (
                    <Button 
                      variant="outlined" 
                      color="error"
                      startIcon={<DeleteIcon />}
                      onClick={handleAvatarReset}
                      sx={{ 
                        mt: 2,
                        borderRadius: '20px',
                        textTransform: 'none',
                        fontWeight: 600,
                        borderWidth: '2px',
                        '&:hover': {
                          borderWidth: '2px',
                          transform: 'translateY(-1px)',
                        },
                        transition: 'all 0.3s ease',
                      }}
                    >
                      Сбросить аватар
                    </Button>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>

          {apiError && (
            <Alert 
              severity="error" 
              sx={{ 
                mb: 3,
                borderRadius: 2,
                border: '1px solid rgba(211, 47, 47, 0.3)',
              }}
            >
              {apiError}
            </Alert>
          )}

          {/* Форма редактирования */}
          <Grid container spacing={3}>
            <Grid item xs={12}>
            <TextField 
                fullWidth 
                required 
                label="Полное имя (ФИО)" 
                name="fullName" 
                value={formData.fullName} 
                onChange={handleChange}
                error={!!errors.fullName}
                helperText={errors.fullName}
                sx={{
                  width: '250px',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    '&:hover fieldset': {
                      borderColor: '#42a5f5',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1976d2',
                      borderWidth: '2px',
                    },
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#1976d2',
                  },
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
            <TextField 
                fullWidth 
                required 
                label="Email" 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange}
                error={!!errors.email}
                helperText={errors.email}
                sx={{
                  width: '250px',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    '&:hover fieldset': {
                      borderColor: '#42a5f5',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1976d2',
                      borderWidth: '2px',
                    },
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#1976d2',
                  },
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
            <TextField 
                fullWidth 
                label="Телефон" 
                name="phone" 
                value={formData.phone} 
                onChange={handleChange}
                error={!!errors.phone}
                helperText={errors.phone}
                sx={{
                  width: '220px',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    '&:hover fieldset': {
                      borderColor: '#42a5f5',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1976d2',
                      borderWidth: '2px',
                    },
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#1976d2',
                  },
                }}
              />
            </Grid>
          </Grid>

          {/* Кнопки действий */}
          <Box 
            display="flex" 
            justifyContent="flex-end" 
            gap={2} 
            mt={4}
            sx={{
              pt: 3,
              borderTop: '1px solid rgba(33, 150, 243, 0.2)',
            }}
          >
            <Button 
              variant="outlined" 
              startIcon={<CancelIcon />} 
              onClick={() => navigate(-1)} 
              disabled={saving}
              sx={{
                borderRadius: '25px',
                px: 4,
                py: 1,
                fontWeight: 600,
                textTransform: 'none',
                border: '2px solid #1976d2',
                color: '#1976d2',
                '&:hover': {
                  backgroundColor: 'rgba(25, 118, 210, 0.04)',
                  border: '2px solid #1565c0',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 12px rgba(33, 150, 243, 0.2)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Отмена
            </Button>
            
            <Button 
              type="submit" 
              variant="contained" 
              startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />} 
              disabled={saving}
              sx={{
                borderRadius: '25px',
                px: 4,
                py: 1,
                fontWeight: 600,
                textTransform: 'none',
                background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                boxShadow: '0 4px 15px rgba(33, 150, 243, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #1565c0 0%, #0d47a1 100%)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 6px 20px rgba(33, 150, 243, 0.5)',
                },
                '&:disabled': {
                  background: 'rgba(0, 0, 0, 0.12)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              {saving ? 'Сохранение...' : 'Сохранить изменения'}
            </Button>
          </Box>
        </Paper>
      {/* --- СЕКЦИЯ БЕЗОПАСНОСТИ --- */}
      <Paper 
          component="form" 
          onSubmit={handlePasswordSubmit}
          sx={{ 
            p: 4, mt: 4, borderRadius: 3, 
            background: 'rgba(255, 255, 255, 0.9)', 
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            boxShadow: '0 8px 32px rgba(211, 47, 47, 0.15)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute', top: 0, left: 0, right: 0, height: '4px',
              background: 'linear-gradient(90deg, #f44336, #d32f2f)',
            }
          }}
        >
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#d32f2f', mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                <VpnKeyIcon />
                Смена пароля
            </Typography>

            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <TextField 
                        sx={{width: '625px'}}
                        required 
                        type={showPassword ? 'text' : 'password'}
                        label="Текущий пароль" 
                        name="oldPassword" 
                        value={passwordData.oldPassword} 
                        onChange={handlePasswordChange} 
                        error={!!passwordErrors.oldPassword} 
                        helperText={passwordErrors.oldPassword}
                        InputProps={{
                          startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment>,
                          endAdornment: <InputAdornment position="end">
                              <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                  {showPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                          </InputAdornment>
                        }}
                    />
                </Grid>

                <Grid item xs={12} md={6}>
                    <TextField 
                        fullWidth 
                        sx={{width: '300px'}}
                        required 
                        type={showPassword ? 'text' : 'password'}
                        label="Новый пароль" 
                        name="newPassword" 
                        value={passwordData.newPassword} 
                        onChange={handlePasswordChange} 
                        error={!!passwordErrors.newPassword} 
                        helperText={passwordErrors.newPassword}
                        InputProps={{
                           startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment>
                        }}
                    />

                    {passwordData.newPassword && <PasswordStrengthIndicator password={passwordData.newPassword} />}
                </Grid>


                <Grid item xs={12} md={6}>
                    <TextField 
                        fullWidth 
                        sx={{width: '300px'}}
                        required 
                        type={showPassword ? 'text' : 'password'}
                        label="Повторите новый пароль" 
                        name="confirmPassword" 
                        value={passwordData.confirmPassword} 
                        onChange={handlePasswordChange} 
                        error={!!passwordErrors.confirmPassword} 
                        helperText={passwordErrors.confirmPassword}
                        InputProps={{
                          startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment>
                        }}
                    />
                </Grid>
            </Grid>


            <Box display="flex" justifyContent="flex-end" mt={4}>
                <Button 
                    type="submit" 
                    variant="contained" 
                    color="primary" 
                    disabled={passwordSaving} 
                    startIcon={passwordSaving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                    sx={{
                        borderRadius: '25px',
                        px: 4,
                        py: 1,
                        fontWeight: 600,
                        textTransform: 'none',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                        }
                    }}
                >
                    {passwordSaving ? 'Сохранение...' : 'Сменить пароль'}
                </Button>
            </Box>
        </Paper>
        
        {/* Snackbar для всех уведомлений */}
        <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({...snackbar, open: false})} TransitionComponent={Slide}>
            <Alert onClose={() => setSnackbar({...snackbar, open: false})} severity={snackbar.severity} sx={{ width: '100%' }}>
                {snackbar.message}
            </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}