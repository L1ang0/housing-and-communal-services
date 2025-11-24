import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Button, Typography, Box, IconButton, Avatar, Menu, MenuItem, Divider, Tooltip, 
  ListItemIcon, CircularProgress, List, ListItemText, ListItem, Popover, Badge
} from '@mui/material';
import {
  Home as HomeIcon,
  Description as DescriptionIcon,
  Receipt as ReceiptIcon,
  Login as LoginIcon,
  Logout as LogoutIcon,
  PeopleAlt as PeopleAltIcon,
  AccountCircle as AccountCircleIcon,
  Settings as SettingsIcon,
  MarkEmailRead as MarkEmailReadIcon,
  Notifications as NotificationsIcon,
  Apartment as ApartmentIcon,
  DomainVerification as DomainVerificationIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  Money as MoneyIcon,
  Speed as SpeedIcon,
  ListAlt as ListAltIcon
  
} from '@mui/icons-material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../shared/hooks/useAuth';
import StyledBadge from '../../shared/components/StyledBadge/StyledBadge';
import { useActivity } from '../../shared/context/ActivityContext';
import { getMyNotifications, markAsRead, markAllAsRead } from '../../shared/api/notifications';
import { NavItem } from './NavItem';

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, isAdmin, isEmployee, loading } = useAuth();
  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hoveredElement, setHoveredElement] = useState(null);
  const [notificationsAnchorEl, setNotificationsAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const status = useActivity();
  const unreadCount = notifications.filter(n => !n.read).length;

  const { hasRole } = useAuth();
  const isAdminOrEmployee = hasRole('ROLE_ADMIN') || hasRole('ROLE_EMPLOYEE');

  // Загружаем уведомления, когда пользователь залогинен
  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
    } else {
      setNotifications([]); // Очищаем при выходе
    }
  }, [isAuthenticated]);

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);

      const response = await getMyNotifications();

      setNotifications(response.data);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markAsRead(id);
      // Обновляем состояние на фронтенде, не делая лишний запрос
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };
  
 // --- Пункты навигации ---
  
 const navItems = [
  { name: 'Главная', path: '/', icon: <HomeIcon /> },
];

// Добавляем кнопки только если пользователь аутентифицирован
if (isAuthenticated) {

  const isResident = hasRole('ROLE_RESIDENT');
  const isEmployee = hasRole('ROLE_EMPLOYEE');
  const isAdmin = hasRole('ROLE_ADMIN');
  const isStaff = isAdmin || isEmployee; // Является ли сотрудником или админом

  // --- ФОРМИРОВАНИЕ МЕНЮ "ОБЪЕКТЫ" ---
  if (isResident || isStaff) {
    const objectsMenu = { 
      name: 'Объекты', 
      icon: <ApartmentIcon />,
      children: [] 
    };
    // Если это сотрудник/админ, добавляем админские ссылки
    if (isStaff) {
      objectsMenu.children.push({ name: 'Все объекты', path: '/admin/all-units', icon: <PeopleAltIcon /> });
      objectsMenu.children.push({ name: 'Мои объекты', path: '/my-units', icon: <AccountCircleIcon /> });
      if (isAdmin) {
        objectsMenu.children.push({ name: 'Заявки на объекты', path: '/admin/unit-requests', icon: <DomainVerificationIcon /> });
      }
    }
    // Если есть роль жильца, добавляем пользовательскую ссылку
    if (isResident) {
      objectsMenu.children.push({ name: 'Мои объекты', path: '/my-units', icon: <AccountCircleIcon /> });
    }
    
    // Если в меню только один пункт, делаем его обычной кнопкой, а не выпадающим списком
    if (objectsMenu.children.length === 1) {
      navItems.push({ ...objectsMenu.children[0], name: 'Мои объекты', icon: <ApartmentIcon /> });
    } else {
      navItems.push(objectsMenu);
    }
  }

  // --- ФОРМИРОВАНИЕ МЕНЮ "СЧЕТА / BILLING" ---
  if (isResident || isStaff) {
      const billingMenu = {
          name: 'Счета',
          icon: <ReceiptIcon />,
          children: []
      };
      if (isStaff) {
          billingMenu.children.push({ name: 'Все счета', path: '/admin/invoices', icon: <ListAltIcon /> });
      }
      if (isResident) {
          billingMenu.children.push({ name: 'Мои счета', path: '/my-invoices', icon: <ReceiptIcon /> });
      }

      if (billingMenu.children.length === 1) {
          // Если у пользователя только один пункт (или "Мои счета", или "Все счета"), показываем как кнопку
          navItems.push(billingMenu.children[0]);
      } else {
          navItems.push(billingMenu);
      }
  }

  // --- ФОРМИРОВАНИЕ МЕНЮ "ПРИБОРЫ УЧЕТА" ---
  if (isResident || isStaff) {
      const metersMenu = {
          name: 'Приборы учета',
          icon: <SpeedIcon />,
          children: []
      };
      if (isStaff) {
          metersMenu.children.push({ name: 'Управление счетчиками', path: '/admin/meters', icon: <SettingsIcon /> });
      }
      if (isResident) {
          metersMenu.children.push({ name: 'Подача показаний', path: '/meters', icon: <SpeedIcon /> });
      }

      if (metersMenu.children.length === 1) {
          // Если только один пункт, показываем как кнопку
          navItems.push(metersMenu.children[0]);
      } else {
          navItems.push(metersMenu);
      }
  }

  // --- ПУНКТЫ ТОЛЬКО ДЛЯ АДМИНА (ROLE_ADMIN) ---
  if (isAdmin) {
    navItems.push({ name: 'Пользователи', path: '/users', icon: <PeopleAltIcon /> });
    navItems.push({ name: 'Настройки биллинга', path: '/admin/billing', icon: <MoneyIcon /> });
  }

  // --- ОБЩИЕ ПУНКТЫ ДЛЯ ВСЕХ АВТОРИЗОВАННЫХ ---
  navItems.push({ name: 'Заявки', path: '/requests', icon: <DescriptionIcon /> });
}

  // Обновление времени каждую секунду
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleProfileClick = (event) => setProfileAnchorEl(event.currentTarget);
  const handleProfileClose = () => setProfileAnchorEl(null);
  const handleNotificationsClick = (event) => setNotificationsAnchorEl(event.currentTarget);
  const handleNotificationsClose = () => setNotificationsAnchorEl(null);
  
  const handleLogout = () => {
    logout();
    handleProfileClose();
    navigate('/');
  };

  const profileOpen = Boolean(profileAnchorEl);

  // Форматирование времени с раздельными компонентами
  const getTimeComponents = (date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return { hours, minutes, seconds };
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    // 1. Превращаем строку, пришедшую с бэкенда, в объект Date
    const date = new Date(dateString);
  
    // 2. Добавляем проверку на случай, если дата по какой-то причине невалидна
    if (isNaN(date.getTime())) {
      return "Неверная дата";
    }
  
    // 3. Возвращаем отформатированную строку, как и раньше
    return date.toLocaleDateString('ru-RU', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Градиенты для разных элементов времени
  const getTimeGradient = (element) => {
    const baseGradients = {
      hours: 'linear-gradient(45deg, #FFFFFF 0%, #E3F2FD 50%, #BBDEFB 100%)',
      minutes: 'linear-gradient(45deg, #BBDEFB 0%, #90CAF9 50%, #64B5F6 100%)',
      seconds: 'linear-gradient(45deg, #BBDEFB 0%, #90CAF9 50%, #64B5F6 100%)',
      time: 'linear-gradient(45deg, #FFFFFF 0%, #E3F2FD 50%, #BBDEFB 100%)'
    };

    const hoverGradients = {
      hours: 'linear-gradient(45deg, #FFEB3B 0%, #FFC107 50%, #FF9800 100%)',
      minutes: 'linear-gradient(45deg, #4CAF50 0%, #66BB6A 50%, #81C784 100%)',
      seconds: 'linear-gradient(45deg, #F44336 0%, #EF5350 50%, #E57373 100%)',
      time: 'linear-gradient(45deg, #FFEB3B 0%, #FFC107 50%, #FF9800 100%)'
    };

    return hoveredElement === element ? hoverGradients[element] : baseGradients[element];
  };

  const timeComponents = getTimeComponents(currentTime);

  return (
    <AppBar
      position="sticky"
      elevation={2}
      sx={{
        background: 'linear-gradient(135deg, #42a5f5 0%, #1976d2 100%)',
        backdropFilter: 'blur(10px)',
        borderBottom: 'none',
        color: 'white',
        boxShadow: '0 4px 20px rgba(25, 118, 210, 0.15)',
      }}
    >
      <Toolbar sx={{ 
        justifyContent: 'space-between', 
        height: {
          xs: '100px',
          sm: '100px',
          md: '100px', // На средних экранах ширина будет по гриду
          lg: '94px'  // Фиксированная ширина на больших экранах
        },
        position: 'relative'
      }}>
        {/* Логотип с исправленным изображением */}
        <Box
          component={Link} 
          to="/"
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            textDecoration: 'none', 
            color: 'inherit',
            position: 'absolute',
            left: 16,
            zIndex: 2,
            '&:hover': {
              transform: 'scale(1.05)',
              transition: 'transform 0.3s ease'
            }
          }}
        >
          <Box
            sx={{
              width: { xs: 45, sm: 55, md: 60 },
              height: { xs: 45, sm: 55, md: 60 },
              backgroundColor: 'white',
              borderRadius: { xs: '10px', sm: '12px' },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: { xs: '8px', sm: '12px' },
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              overflow: 'hidden'
            }}
          >
            <img 
              src="/logo.png" 
              alt="HomeHub Logo" 
              style={{ 
                width: '120%',
                height: '120%',
                objectFit: 'contain',
                display: 'block'
              }} 
            />
          </Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 800, 
              letterSpacing: '0.5px',
              display: { xs: 'none', sm: 'block' },
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              fontSize: { sm: '1.0rem', md: '1.5rem', lg: '2.325rem' }
            }}
          >
            HomeHub
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              fontWeight: 800, 
              letterSpacing: '0.5px',
              display: { xs: 'block', sm: 'none' },
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            }}
          >
            HH
          </Typography>
        </Box>

        {/* Навигация - адаптивная */}
        <Box sx={{ 
          display: { xs: 'none', sm: 'flex' }, 
          gap: 0.5,
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '25px',
          padding: '3px',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          maxWidth: { sm: '600px', md: '700px', lg: '900px', xl: '680px' },
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          {navItems.map((item) => (
            <NavItem key={item.name} item={item} />
          ))}
        </Box>

        {/* Часы - возврат к предыдущему формату с раздельными hover эффектами */}
        <Box
      sx={{
        position: 'absolute',
        right: isAuthenticated ? 120 : 200,
        display: { xs: 'none', lg: 'flex' },
        alignItems: 'center',
        gap: 1.5,
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.10) 100%)',
        backdropFilter: 'blur(20px)',
        borderRadius: '18px',
        padding: '9px 18px',
        border: '1px solid rgba(255, 255, 255, 0.25)',
        boxShadow: `
          0 6px 25px rgba(31, 38, 135, 0.3),
          0 3px 12px rgba(255, 255, 255, 0.08),
          inset 0 0 0 1px rgba(255, 255, 255, 0.1)
        `,
        animation: 'pulseGlow 3s ease-in-out infinite alternate',
        '@keyframes pulseGlow': {
          '0%': {
            boxShadow: `
              0 6px 25px rgba(31, 38, 135, 0.3),
              0 3px 12px rgba(255, 255, 255, 0.08),
              inset 0 0 0 1px rgba(255, 255, 255, 0.1)
            `,
          },
          '100%': {
            boxShadow: `
              0 8px 30px rgba(66, 165, 245, 0.4),
              0 4px 15px rgba(255, 255, 255, 0.12),
              inset 0 0 0 1px rgba(255, 255, 255, 0.15)
            `,
          }
        },
        transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      }}
    >
  {/* Время и дата с раздельными hover эффектами */}
  <Box 
    sx={{ textAlign: 'center' }}
    onMouseEnter={() => setHoveredElement('time')}
    onMouseLeave={() => setHoveredElement(null)}
  >
    {/* Время с раздельными цветами для часов, минут и секунд */}
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.3 }}>
      {/* Часы */}
      <Box 
        onMouseEnter={() => setHoveredElement('hours')}
        onMouseLeave={() => setHoveredElement('time')}
        sx={{ transition: 'all 0.9s cubic-bezier(0.25, 0.46, 0.45, 0.94)' }}
      >
        <Typography
          component="span"
          sx={{
            fontWeight: '700',
            fontSize: '1rem',
            lineHeight: 1,
            background: getTimeGradient('hours'),
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: hoveredElement === 'hours' ? '0 1px 8px rgba(255, 193, 7, 0.3)' : '0 1px 4px rgba(25, 118, 210, 0.2)',
            fontFamily: '"SF Mono", "Monaco", "Inconsolata", "Roboto Mono", monospace',
            letterSpacing: '0.3px',
            cursor: 'pointer',
            transition: 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            transform: hoveredElement === 'hours' ? 'scale(1.08)' : 'scale(1)',
            display: 'inline-block'
          }}
        >
          {timeComponents.hours}
        </Typography>
      </Box>

      <Typography
        component="span"
        sx={{
          color: 'rgba(255, 255, 255, 0.6)',
          fontWeight: '300',
          fontSize: '1rem',
          lineHeight: 1,
          transition: 'all 0.7s ease'
        }}
      >
        :
      </Typography>

      {/* Минуты */}
      <Box 
        onMouseEnter={() => setHoveredElement('minutes')}
        onMouseLeave={() => setHoveredElement('time')}
        sx={{ transition: 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)' }}
      >
        <Typography
          component="span"
          sx={{
            fontWeight: '700',
            fontSize: '1rem',
            lineHeight: 1,
            background: getTimeGradient('minutes'),
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: hoveredElement === 'minutes' ? '0 1px 8px rgba(76, 175, 80, 0.3)' : '0 1px 4px rgba(25, 118, 210, 0.2)',
            fontFamily: '"SF Mono", "Monaco", "Inconsolata", "Roboto Mono", monospace',
            letterSpacing: '0.7px',
            cursor: 'pointer',
            transition: 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            transform: hoveredElement === 'minutes' ? 'scale(1.08)' : 'scale(1)',
            display: 'inline-block'
          }}
        >
          {timeComponents.minutes}
        </Typography>
      </Box>

      <Typography
        component="span"
        sx={{
          color: 'rgba(255, 255, 255, 0.6)',
          fontWeight: '300',
          fontSize: '1rem',
          lineHeight: 1,
          transition: 'all 0.7s ease'
        }}
      >
        :
      </Typography>

      {/* Секунды в основном блоке времени */}
      <Box 
        onMouseEnter={() => setHoveredElement('seconds')}
        onMouseLeave={() => setHoveredElement('time')}
        sx={{ transition: 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)' }}
      >
        <Typography
          component="span"
          sx={{
            fontWeight: '700',
            fontSize: '1rem',
            lineHeight: 1,
            background: getTimeGradient('seconds'),
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: hoveredElement === 'seconds' ? '0 1px 8px rgba(244, 67, 54, 0.3)' : '0 1px 4px rgba(25, 118, 210, 0.2)',
            fontFamily: '"SF Mono", "Monaco", "Inconsolata", "Roboto Mono", monospace',
            letterSpacing: '0.3px',
            cursor: 'pointer',
            transition: 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            transform: hoveredElement === 'seconds' ? 'scale(1.08)' : 'scale(1)',
            display: 'inline-block'
          }}
        >
          {timeComponents.seconds}
        </Typography>
      </Box>
    </Box>

    {/* Дата */}
    <Typography
      variant="caption"
      sx={{
        background: hoveredElement === 'time' 
          ? 'linear-gradient(45deg, #FFC107 0%, #FF9800 100%)'
          : 'linear-gradient(45deg, rgba(255, 255, 255, 0.8) 0%, rgba(227, 242, 253, 0.7) 100%)',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        fontSize: '0.65rem',
        fontWeight: '500',
        lineHeight: 1.2,
        textShadow: hoveredElement === 'time' 
          ? '0 1px 3px rgba(255, 152, 0, 0.25)'
          : '0 1px 2px rgba(25, 118, 210, 0.15)',
        transition: 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        display: 'block',
        mt: 0.2
      }}
    >
      {formatDate(currentTime)}
    </Typography>
  </Box>

  {/* Разделитель */}
  <Box
    sx={{
      width: '2px',
      height: '28px',
      background: 'linear-gradient(180deg, transparent 0%, rgba(255, 255, 255, 0.7) 20%, rgba(187, 222, 251, 0.8) 50%, rgba(255, 255, 255, 0.7) 80%, transparent 100%)',
      borderRadius: '1px',
      boxShadow: '0 0 6px rgba(187, 222, 251, 0.4)',
      transition: 'all 0.7s ease'
    }}
  />

  {/* Отдельный блок секунд справа */}
  <Box 
    sx={{ 
      textAlign: 'center', 
      minWidth: '38px',
      transition: 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    }}
    onMouseEnter={() => setHoveredElement('seconds')}
    onMouseLeave={() => setHoveredElement(null)}
  >
    <Typography
      variant="h6"
      sx={{
        fontWeight: '700',
        fontSize: '1.2rem',
        background: getTimeGradient('seconds'),
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        lineHeight: 1,
        fontFamily: '"SF Mono", "Monaco", "Inconsolata", "Roboto Mono", monospace',
        textShadow: hoveredElement === 'seconds' ? '0 1px 8px rgba(244, 67, 54, 0.3)' : '0 1px 4px rgba(25, 118, 210, 0.2)',
        letterSpacing: '0.3px',
        cursor: 'pointer',
        transition: 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        transform: hoveredElement === 'seconds' ? 'scale(1.08)' : 'scale(1)',
      }}
    >
      {timeComponents.seconds}
    </Typography>
    <Typography
      variant="caption"
      sx={{
        background: hoveredElement === 'seconds'
          ? 'linear-gradient(45deg, #EF5350 0%, #E57373 100%)'
          : 'linear-gradient(45deg, rgba(255, 255, 255, 0.7) 0%, rgba(187, 222, 251, 0.7) 100%)',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        fontSize: '0.6rem',
        fontWeight: '500',
        textShadow: hoveredElement === 'seconds'
          ? '0 1px 3px rgba(239, 83, 80, 0.25)'
          : '0 1px 2px rgba(25, 118, 210, 0.15)',
        transition: 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      }}
    >
      сек
    </Typography>
  </Box>
</Box>
{/* Блок пользователя */}
<Box
  sx={{
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    position: 'absolute',
    right: 16,
    zIndex: 2,
  }}
>
  {loading ? (
    <CircularProgress size={24} color="inherit" />
  ) : isAuthenticated && user ? (
    <>
      {/* Аватарка с индикатором онлайн-статуса */}
      <Tooltip title="Профиль">
        <IconButton
          onClick={handleProfileClick}
          sx={{
            p: 0,
            '&:hover': { transform: 'scale(1.1)' },
            transition: 'transform 0.3s ease',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            position: 'relative',
          }}
        >
          <StyledBadge
            overlap="circular"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            variant="dot"
            status={status}
          >
            <Avatar
              src={
                user.avatarUrl
                  ? `http://localhost:8080${user.avatarUrl}`
                  : undefined
              }
              alt={user.fullName || ''}
              sx={{
                width: 72,
                height: 72,
                border: '2px solid white',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
              }}
            >
              {user.fullName?.charAt(0)}
            </Avatar>
          </StyledBadge>
        </IconButton>
      </Tooltip>

      {/* Иконка уведомлений прямо на аватарке (слева) */}
      <Box
        sx={{
          position: 'absolute',
          top: '85%',
          right: 50,
          transform: 'translateY(-50%)',
        }}
      >
        <Tooltip title="Уведомления">
          <IconButton
            color="primary"
            onClick={(e) => setNotificationsAnchorEl(e.currentTarget)}
            sx={{
              backgroundColor: 'white',
              width: 25,
              height: 25,
              border: '2px solid white',
              '&:hover': {
                backgroundColor: '#f5f5f5',
                transform: 'scale(1.1)',
              },
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}
          >
            <Badge
              badgeContent={unreadCount}
              color="error"
              sx={{
                '& .MuiBadge-badge': {
                  fontSize: '0.7rem',
                  height: '16px',
                  minWidth: '16px',
                },
              }}
            >
              <NotificationsIcon sx={{ fontSize: '20px' }} />
            </Badge>
          </IconButton>
        </Tooltip>
      </Box>

      <Popover
        open={Boolean(notificationsAnchorEl)}
        onClose={handleNotificationsClose} // <-- Используем правильный обработчик
        disableScrollLock={true}
        anchorEl={notificationsAnchorEl}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        PaperProps={{ sx: { width: 380, borderRadius: 3, mt: 2, boxShadow: '0 8px 24px rgba(0,0,0,0.15)' } }}
      >
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee' }}>
          <Typography variant="h6">Уведомления</Typography>
          {/* Кнопка "Прочитать все" появляется, только если есть непрочитанные */}
          {unreadCount > 0 && (
            <Button size="small" onClick={handleMarkAllAsRead}>
              Прочитать все
            </Button>
          )}
        </Box>

        {loadingNotifications ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <List sx={{ maxHeight: 400, overflow: 'auto', p: 1 }}>
            {notifications.length > 0 ? (
              notifications.map((n) => (
                // Оборачиваем каждый элемент в MenuItem для правильного поведения и стилей при наведении
                <MenuItem
                  key={n.id}
                  // Если есть ссылка - это компонент Link, если нет - обычный div
                  component={n.link ? Link : 'div'}
                  to={n.link || '#'}
                  onClick={handleNotificationsClose} // Закрываем поповер при клике на любой элемент
                  sx={{
                    display: 'block',
                    whiteSpace: 'normal',
                    bgcolor: n.read ? 'transparent' : 'rgba(25, 118, 210, 0.08)',
                    borderRadius: 2,
                    mb: 1,
                    p: 0, // Убираем внутренние отступы MenuItem, чтобы ListItem занял все место
                    '&:hover': {
                        backgroundColor: n.read ? 'rgba(0, 0, 0, 0.04)' : 'rgba(25, 118, 210, 0.12)'
                    }
                  }}
                >
                  <ListItem sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                      primary={<Typography variant="body2" fontWeight="bold">{n.title}</Typography>}
                      secondary={
                        <>
                          <Typography component="span" variant="body2" color="text.secondary">{n.message}</Typography>
                          <Typography component="span" variant="caption" display="block" sx={{ mt: 0.5 }}>{formatDate(n.createdAt)}</Typography>
                        </>
                      }
                    />
                    {!n.read && (
                      <Tooltip title="Пометить как прочитанное">
                        <IconButton
                          edge="end"
                          size="small"
                          // Предотвращаем переход по ссылке и закрытие меню при клике на эту кнопку
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            handleMarkAsRead(n.id);
                          }}
                        >
                          <MarkEmailReadIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </ListItem>
                </MenuItem>
              ))
            ) : (
              <Typography sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>
                У вас пока нет уведомлений
              </Typography>
            )}
          </List>
        )}
      </Popover>

      {/* Меню профиля */}
      <Menu
        anchorEl={profileAnchorEl}
        open={profileOpen}
        onClose={handleProfileClose}
        disableScrollLock={true}
        sx={{
          mt: 1.5,
          '& .MuiPaper-root': {
            borderRadius: '16px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
            minWidth: 200,
            background: 'linear-gradient(135deg, #fff 0%, #f8f9fa 100%)',
          },
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box
          sx={{
            mt: -1.5,
            px: 2,
            py: 1.5,
            textAlign: 'center',
            background:
              'linear-gradient(135deg, #42a5f5 0%, #1976d2 100%)',
            color: 'white',
            borderRadius: '16px 16px 0 0',
          }}
        >
          <Typography fontWeight="bold" fontSize="16px">
            {user.fullName}
          </Typography>
          <Typography
            variant="body2"
            sx={{ opacity: 0.9, fontSize: '12px' }}
          >
            {user.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          component={Link}
          to="/profile"
          onClick={handleProfileClose}
          sx={{
            py: 1.5,
            '&:hover': {
              backgroundColor: 'rgba(25, 118, 210, 0.08)',
              transform: 'translateX(4px)',
            },
            transition: 'all 0.2s ease',
          }}
        >
          <ListItemIcon>
            <AccountCircleIcon fontSize="small" color="primary" />
          </ListItemIcon>
          Мой профиль
        </MenuItem>
        <MenuItem
          component={Link}
          to="/profile/edit"
          onClick={handleProfileClose}
          sx={{
            py: 1.5,
            '&:hover': {
              backgroundColor: 'rgba(25, 118, 210, 0.08)',
              transform: 'translateX(4px)',
            },
            transition: 'all 0.2s ease',
          }}
        >
          <ListItemIcon>
            <SettingsIcon fontSize="small" color="primary" />
          </ListItemIcon>
          Настройки профиля
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={handleLogout}
          sx={{
            py: 1.5,
            color: 'error.main',
            '&:hover': {
              backgroundColor: 'rgba(211, 47, 47, 0.08)',
              transform: 'translateX(4px)',
            },
            transition: 'all 0.2s ease',
          }}
        >
          <ListItemIcon>
            <LogoutIcon fontSize="small" color="error" />
          </ListItemIcon>
          Выйти
        </MenuItem>
      </Menu>
    </>
  ) : (
    <Button
      component={Link}
      to="/auth/login"
      variant="outlined"
      startIcon={<LoginIcon sx={{ fontSize: '20px' }} />}
      sx={{
        borderRadius: '16px',
        textTransform: 'none',
        fontWeight: 600,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        color: 'white',
        border: '1.5px solid rgba(255, 255, 255, 0.3)',
        px: 2.5,
        py: 1,
        minWidth: 'auto',
        fontSize: '0.9rem',
        backdropFilter: 'blur(10px)',
        position: 'relative',
        overflow: 'hidden',
        '&:hover': {
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          border: '1.5px solid rgba(255, 255, 255, 0.5)',
          transform: 'translateY(-1px)',
          boxShadow: '0 4px 15px rgba(255, 255, 255, 0.2)',
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: '-100%',
          width: '100%',
          height: '100%',
          background:
            'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
          transition: 'left 0.5s ease',
        },
        '&:hover::before': { left: '100%' },
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      Войти
    </Button>
  )}
</Box>

      </Toolbar>
    </AppBar>
  );
}