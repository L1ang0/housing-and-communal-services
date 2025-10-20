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
  Avatar
} from '@mui/material';
import { 
  ArrowBack as ArrowBackIcon, 
  Save as SaveIcon, 
  Cancel as CancelIcon, 
  AccountCircle as AccountCircleIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PhotoCamera as PhotoCameraIcon
} from '@mui/icons-material';
import { getCurrentUser, updateCurrentUser, uploadAvatar, deleteAvatar } from '../../shared/api/users';
import { useAuth } from '../../shared/hooks/useAuth'; 

export function MyProfileEditPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const fileInputRef = React.useRef(null);
  const { updateUser } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
  });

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
        setError(err.message || 'Не удалось загрузить данные');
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
      setError(err.message || 'Ошибка загрузки аватара');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await updateCurrentUser(formData);
      navigate('/profile');
    } catch (err) {
      setError(err.message || 'Ошибка при сохранении');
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
      setError(err.message || 'Ошибка сброса аватара');
    }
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

          {error && (
            <Alert 
              severity="error" 
              sx={{ 
                mb: 3,
                borderRadius: 2,
                border: '1px solid rgba(211, 47, 47, 0.3)',
              }}
            >
              {error}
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
                sx={{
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
                sx={{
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
                sx={{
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
      </Container>
    </Box>
  );
}