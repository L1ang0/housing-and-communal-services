import React, { useState, useEffect } from 'react'; 
import { Link, useNavigate, useLocation } from 'react-router-dom'; 
import { 
  TextField, Button, Typography, Paper, Divider,
  InputAdornment, IconButton, Alert, Checkbox, 
  FormControlLabel, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  useTheme,GlobalStyles,
  alpha
} from '@mui/material';
import { 
  Person as PersonIcon, Lock as LockIcon,
  Visibility, VisibilityOff, Email as EmailIcon
} from '@mui/icons-material';
import { login as apiLogin, requestPasswordReset } from '../../shared/api/auth'; 
import Box from '@mui/material/Box';
import { useAuth } from '../../shared/hooks/useAuth'; 
import { keyframes } from '@emotion/react';

// Анимации только для формы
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

  const handleClose = () => {
      onClose();
      setTimeout(() => {
          setEmail('');
          setMessage('');
          setError('');
      }, 300);
  };

  return (
      <Dialog 
        open={open} 
        onClose={handleClose}
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
          }
        }}
      >
          <DialogTitle sx={{ 
            textAlign: 'center',
            background: 'linear-gradient(135deg, #1976d2 0%, #115293 100%)',
            color: 'white',
            py: 2
          }}>
            Восстановление пароля
          </DialogTitle>
          <DialogContent sx={{ p: 3 }}>
              <DialogContentText sx={{ mb: 2, textAlign: 'center' }}>
                  Введите ваш email, который вы использовали при регистрации. Мы отправим на него ссылку для сброса пароля.
              </DialogContentText>
              {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
              {!message && (
                  <TextField
                      autoFocus
                      margin="dense"
                      label="Email"
                      type="email"
                      fullWidth
                      variant="outlined"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon color="action" />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        }
                      }}
                  />
              )}
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
              <Button 
                onClick={handleClose}
                sx={{
                  borderRadius: 2,
                  px: 3,
                  textTransform: 'none'
                }}
              >
                Отмена
              </Button>
              {!message && (
                <Button 
                  onClick={handleSubmit}
                  variant="contained"
                  sx={{
                    borderRadius: 2,
                    px: 3,
                    textTransform: 'none',
                    background: 'linear-gradient(135deg, #1976d2 0%, #115293 100%)',
                  }}
                >
                  Отправить
                </Button>
              )}
          </DialogActions>
      </Dialog>
  );
};

export function LoginPage() {
  const theme = useTheme();
  const { login } = useAuth();
  const [username, setUsername] = useState(() => localStorage.getItem('rememberedUsername') || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => !!localStorage.getItem('rememberedUsername'));
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const successMessage = location.state?.successMessage;
  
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
    setIsLoading(true);
    
    try {
      const response = await apiLogin({ username, password });
      
      if (rememberMe) {
        localStorage.setItem('rememberedUsername', username);
      } else {
        localStorage.removeItem('rememberedUsername');
      }

      setTimeout(() => {
        login(response.token); 
        navigate('/');
      }, 500);

    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Произошла ошибка при входе";
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <>
      <GlobalStyles styles={{
        'body': {
          overflowX: 'hidden'
        }
      }} />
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
            maxWidth: 450,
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
            onSubmit={handleSubmit}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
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
                Добро пожаловать
              </Typography>
              
              <Typography 
                variant="body1" 
                sx={{ 
                  color: 'text.secondary',
                }}
              >
                Войдите в свой аккаунт
              </Typography>
            </Box>

            {error && (
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 2,
                  borderRadius: 2,
                }}
              >
                {error}
              </Alert>
            )}

            {/* Поле имени пользователя */}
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

            {/* Поле пароля */}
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
                ),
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

            {/* Запомнить меня и забыли пароль */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mt: 1 
            }}>
              <FormControlLabel 
                control={
                  <Checkbox 
                    checked={rememberMe} 
                    onChange={(e) => setRememberMe(e.target.checked)}
                    sx={{
                      color: 'primary.main',
                      '&.Mui-checked': {
                        color: 'primary.main',
                      }
                    }}
                  />
                } 
                label="Запомнить меня"
                sx={{
                  '& .MuiFormControlLabel-label': {
                    fontSize: '0.875rem',
                  }
                }}
              />
              <Typography 
                onClick={(e) => { e.preventDefault(); setForgotPasswordOpen(true); }}
                sx={{ 
                  color: 'primary.main', 
                  textDecoration: 'none', 
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    textDecoration: 'underline',
                  } 
                }}
              >
                Забыли пароль?
              </Typography>
            </Box>

            {/* Кнопка входа */}
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isLoading}
              fullWidth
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
                'Войти'
              )}
            </Button>

            {/* Разделитель */}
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

            {/* Ссылка на регистрацию */}
            <Typography 
              variant="body1" 
              align="center"
              sx={{ 
                color: 'text.secondary',
              }}
            >
              Нет аккаунта?{' '}
              <Typography 
                component={Link}
                to="/auth/register"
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
                Зарегистрируйтесь
              </Typography>
            </Typography>
          </Box>
        </Paper>
      </Box>

      <ForgotPasswordDialog open={forgotPasswordOpen} onClose={() => setForgotPasswordOpen(false)} />
    </Box>
    </>
  );
}