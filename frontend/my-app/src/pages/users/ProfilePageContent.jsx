import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Box, Container, Typography, Paper, Button, Divider, Chip, List, ListItem, 
  ListItemIcon, ListItemText, IconButton, Avatar, Fade, Tooltip 
} from '@mui/material';
import { 
  Email as EmailIcon, 
  Phone as PhoneIcon, 
  Edit as EditIcon, 
  ArrowBack as ArrowBackIcon, 
  Person as PersonIcon, 
  AccountCircle as AccountCircleIcon,
  Circle as CircleIcon
} from '@mui/icons-material';
import { useAuth } from '../../shared/hooks/useAuth';
import { useActivity } from '../../shared/context/ActivityContext';
import StyledBadge from '../../shared/components/StyledBadge/StyledBadge';

export function ProfilePageContent({ user, isMyProfile }) {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [hoveredAvatar, setHoveredAvatar] = useState(false);
  const editUrl = isMyProfile ? '/profile/edit' : `/profile/${user.id}/edit`;
  const activityStatus = useActivity();

  const displayStatus = isMyProfile ? activityStatus : 'offline';

  // Кнопка "Редактировать" видна админу или если это наш профиль
  const canEdit = isAdmin || isMyProfile;

  const translateRole = (roleName) => {
    switch (roleName) {
      case 'ROLE_ADMIN':
        return 'Администратор';
      case 'ROLE_RESIDENT':
        return 'Жилец';
      case 'ROLE_EMPLOYEE':
        return 'Сотрудник';
      default:
        return roleName;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'online': return '#4CAF50'; // Зеленый
      case 'away': return '#FF9800';   // Желтый
      case 'offline': return '#9E9E9E'; // Серый
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'online': return 'В сети';
      case 'away': return 'Нет на месте'; // Желтый
      case 'offline': return 'Не в сети'; // Серый
      default: return 'Не в сети';
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Заголовок с анимацией */}
      <Box display="flex" alignItems="center" mb={4}>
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
            Профиль пользователя
          </Typography>
        </Box>
      </Box>

      <Fade in timeout={800}>
        <Paper 
          sx={{ 
            p: 4, 
            borderRadius: 3,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
            border: '1px solid rgba(0, 0, 0, 0.05)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #42a5f5, #1976d2)',
            }
          }}
        >
          {/* Блок с аватаркой и основной информацией */}
          <Box display="flex" alignItems="flex-start" mb={4} position="relative">
            {/* Аватар с обводкой и hover эффектом */}
            <Box 
              sx={{ 
                position: 'relative',
                mr: 4,
                '&:hover': {
                  transform: 'scale(1.06)',
                },
                transition: 'transform 0.7s ease'
              }}
              onMouseEnter={() => setHoveredAvatar(true)}
              onMouseLeave={() => setHoveredAvatar(false)}
            >
              <Avatar 
                src={user.avatarUrl ? `http://localhost:8080${user.avatarUrl}` : undefined} 
                sx={{ 
                  width: 140, 
                  height: 140, 
                  border: '4px solid white',
                  boxShadow: `
                    ${hoveredAvatar ? '0 18px 35px rgba(66, 165, 245, 0.3)' : '0 14px 30px rgba(0, 0, 0, 0.1)'},
                    inset 0 0 0 1px rgba(255, 255, 255, 0.8)
                  `,
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  filter: hoveredAvatar ? 'brightness(1.1)' : 'brightness(1)',
                }}
              >
                {user.fullName?.charAt(0)}
              </Avatar>
              
              {/* Индикатор статуса рядом с аватаркой */}
              <Box 
                sx={{ 
                  position: 'absolute',
                  bottom: 1,
                  right: -40,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  px: 1.5,
                  py: 0.5,
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                  border: '1px solid rgba(0, 0, 0, 0.05)'
                }}
              >
                <CircleIcon 
                  sx={{ 
                    fontSize: 8,
                    color: getStatusColor(displayStatus),
                    animation: displayStatus === 'online' ? 'pulse 2s infinite' : 'none',
                    '@keyframes pulse': {
                      '0%': { opacity: 1 },
                      '50%': { opacity: 0.5 },
                      '100%': { opacity: 1 }
                    }
                  }} 
                />
                <Typography 
                  variant="caption" 
                  sx={{ 
                    fontWeight: 600,
                    color: 'text.secondary',
                    fontSize: '0.7rem'
                  }}
                >
                  {getStatusText(displayStatus)}
                </Typography>
              </Box>
            </Box>

            {/* Основная информация */}
            <Box flex={1}>
              <Typography 
                variant="h4" 
                component="h2" 
                sx={{ 
                  fontWeight: 700,
                  mb: 1,
                  background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {user.fullName}
              </Typography>
              
              <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                {user.roles?.map(role => (
                  <Chip 
                    key={role} 
                    label={translateRole(role)} 
                    color={role === 'ROLE_ADMIN' ? 'primary' : 'default'} 
                    size="medium"
                    sx={{
                      fontWeight: 600,
                      '&:hover': {
                        transform: 'translateY(-1px)',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                      },
                      transition: 'all 0.3s ease'
                    }}
                  />
                ))}
              </Box>
            </Box>

            {/* Кнопка редактирования */}
            {canEdit && (
              <Button 
                variant="contained" 
                startIcon={<EditIcon />} 
                onClick={() => navigate(editUrl)} 
                sx={{ 
                  ml: 'auto',
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  fontWeight: 600,
                  background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
                  boxShadow: '0 4px 15px rgba(25, 118, 210, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #1565c0, #1976d2)',
                    transform: 'translateY(-3px)',
                    boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)',
                  },
                  transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                Редактировать
              </Button>
            )}
          </Box>

          <Divider 
            sx={{ 
              my: 4, 
              borderColor: 'rgba(0, 0, 0, 0.08)',
              borderWidth: 1 
            }} 
          />

          {/* Контактная информация */}
          <Box>
            <Typography 
              variant="h5" 
              gutterBottom 
              sx={{ 
                fontWeight: 600,
                mb: 3,
                color: 'text.primary',
                display: 'flex',
                alignItems: 'center',
                background: 'linear-gradient(45deg, #1341a2, #42a5f5)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                '&::after': {
                  content: '""',
                  flex: 1,
                  ml: 2,
                  height: '2px',
                  background: 'linear-gradient(90deg, rgba(25, 118, 210, 0.3), transparent)',
                }
              }}
            >
              Контактная информация
            </Typography>
            
            <List sx={{ '& .MuiListItem-root': { px: 0 } }}>
              <ListItem 
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(25, 118, 210, 0.04)',
                    transform: 'translateX(4px)',
                  }
                }}
              >
                <ListItemIcon>
                  <PersonIcon 
                    sx={{ 
                      color: 'primary.main',
                      '&:hover': { color: 'primary.dark', scale: 1.15, transition: 'all 0.5s ease' }
                    }} 
                  />
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Typography variant="subtitle1" fontWeight={600}>
                      Имя пользователя
                    </Typography>
                  } 
                  secondary={
                    <Typography variant="body1" color="text.primary" sx={{ mt: 0.5 }}>
                      {user.username}
                    </Typography>
                  } 
                />
              </ListItem>
              
              <ListItem 
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(25, 118, 210, 0.04)',
                    transform: 'translateX(4px)',
                  }
                }}
              >
                <ListItemIcon>
                  <EmailIcon 
                    sx={{ 
                      color: 'primary.main',
                      '&:hover': { color: 'primary.dark', scale: 1.15, transition: 'all 0.5s ease' }
                    }} 
                  />
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Typography variant="subtitle1" fontWeight={600}>
                      Email
                    </Typography>
                  } 
                  secondary={
                    <Typography variant="body1" color="text.primary" sx={{ mt: 0.5 }}>
                      {user.email}
                    </Typography>
                  } 
                />
              </ListItem>
              
              <ListItem 
                sx={{
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(25, 118, 210, 0.04)',
                    transform: 'translateX(4px)',
                  }
                }}
              >
                <ListItemIcon>
                  <PhoneIcon 
                    sx={{ 
                      color: user.phone ? 'primary.main' : 'text.disabled',
                      '&:hover': { color: user.phone ? 'primary.dark' : 'text.disabled', scale: 1.15, transition: 'all 0.5s ease' }
                    }} 
                  />
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Typography variant="subtitle1" fontWeight={600}>
                      Телефон
                    </Typography>
                  } 
                  secondary={
                    <Typography 
                      variant="body1" 
                      color={user.phone ? 'text.primary' : 'text.disabled'} 
                      sx={{ mt: 0.5 }}
                    >
                      {user.phone || 'Не указан'}
                    </Typography>
                  } 
                />
              </ListItem>
            </List>
          </Box>
        </Paper>
      </Fade>
    </Container>
  );
}