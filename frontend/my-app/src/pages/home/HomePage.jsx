import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Box, Container, Typography, Grid, Paper, Button, 
  CircularProgress, Stack, Avatar, TextField, MenuItem, 
  Skeleton, useTheme, alpha, GlobalStyles, ButtonBase, Alert 
} from '@mui/material';
import { Link } from 'react-router-dom';
import {
  ArrowForward, Speed as SpeedIcon, Receipt as ReceiptIcon,
  Build as BuildIcon, Article as ArticleIcon, Phone as PhoneIcon, 
  Warning as WarningIcon, Business as BusinessIcon, Thermostat, Opacity, Air,
  CheckCircleOutline, Speed, PeopleAlt, Savings, PeopleAltOutlined, Park, Forest, Grass, Visibility
} from '@mui/icons-material';
import { useAuth } from '../../shared/hooks/useAuth';
import { getAllPosts } from '../../shared/api/blog';
import { keyframes } from '@mui/material/styles';
import { YMaps, Map, Placemark, ZoomControl } from '@pbe/react-yandex-maps';
import { get } from 'lodash';

// --- АНИМАЦИИ ---
const slideInUp = keyframes`from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); }`;
const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;

// --- СТИЛИ ---
const widgetPaperStyles = (theme) => ({
    p: { xs: 2, sm: 3, md: 4 },
    borderRadius: 5,
    height: '100%',
    background: `rgba(255, 255, 255, 0.75)`,
    backdropFilter: 'blur(20px)',
    border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
    boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    '&:hover': {
        transform: 'translateY(-6px)',
        boxShadow: `0 16px 40px rgba(0,0,0,0.12)`,
    }
});

// --- КОМПОНЕНТЫ ---

const MapLoader = ({ address, onLoad }) => {
  const [mapState, setMapState] = useState(null);

  useEffect(() => {
      // Дожидаемся, пока window.ymaps станет доступен
      const interval = setInterval(() => {
          if (window.ymaps && window.ymaps.geocode) {
              clearInterval(interval);
              
              window.ymaps.geocode(address)
                  .then(res => {
                      const firstGeoObject = res.geoObjects.get(0);
                      if (!firstGeoObject) {
                         console.error('Адрес не найден');
                         return;
                      }
                      const coords = firstGeoObject.geometry.getCoordinates();
                      setMapState({ center: coords, zoom: 17 }); // Увеличим зум для точности
                      onLoad(coords); // Передаем координаты в родительский компонент
                  })
                  .catch(err => {
                      console.error('Ошибка геокодирования:', err);
                  });
          }
      }, 500); // Проверяем каждые 500 мс

      return () => clearInterval(interval);
  }, [address, onLoad]);

  if (!mapState) {
      return null; // Не рендерим ничего, пока координаты не найдены
  }

  return (
      <Map state={mapState} width="100%" height="100%">
          <Placemark geometry={mapState.center} options={{ preset: 'islands#violetDotIcon' }} />
          <ZoomControl options={{ float: 'right' }} />
      </Map>
  );
};

// Карточка быстрого действия (ИЗМЕНЕНО: адаптивная ширина и высота)
const QuickActionCard = ({ title, subtitle, icon, linkTo, color }) => {
  const theme = useTheme();
  const [isHovered, setIsHovered] = useState(false);
  const actualColor = typeof color === 'string' ? color : theme.palette.primary.main;

  return (
      <Grid item xs={12} sm={6} md={3}> 
          <Paper
              component={Link}
              to={linkTo}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              sx={{
                  ...widgetPaperStyles(theme),
                  p: 4,
                  textDecoration: 'none',
                  color: 'text.primary',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 240,
                  minWidth: 300,
                  background: `linear-gradient(145deg, ${alpha(theme.palette.background.paper, 0.95)}, ${alpha(actualColor, 0.05)})`,
                  border: `2px solid ${alpha(actualColor, 0.1)}`,
                  borderRadius: 4,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
                  cursor: 'pointer',
                  '&:hover': {
                      transform: 'translateY(-8px) scale(1.02)',
                      borderColor: alpha(actualColor, 0.3),
                      boxShadow: `0 20px 50px ${alpha(actualColor, 0.25)}`,
                      background: `linear-gradient(145deg, ${alpha(theme.palette.background.paper, 0.98)}, ${alpha(actualColor, 0.08)})`,
                      '&::before': {
                          opacity: 1,
                          transform: 'scale(1)'
                      },
                      '& .action-icon': {
                          transform: 'scale(1.1) translateY(-5px)',
                          background: `linear-gradient(135deg, ${actualColor}, ${alpha(actualColor, 0.8)})`,
                          color: '#fff !important',
                          boxShadow: `0 8px 25px ${alpha(actualColor, 0.4)}`
                      },
                      '& .action-title': {
                          color: actualColor,
                          transform: 'translateY(-2px)'
                      }
                  },
                  '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '4px',
                      background: `linear-gradient(90deg, ${actualColor}, ${alpha(actualColor, 0.7)})`,
                      opacity: 0.7,
                      transform: 'scaleX(0.8)',
                      transition: 'all 0.4s ease',
                      zIndex: 1
                  }
              }}
          >
              {/* Декоративный фон при наведении */}
              <Box sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: '0%',
                  height: '0%',
                  background: `radial-gradient(circle, ${alpha(actualColor, 0.1)} 0%, transparent 70%)`,
                  transition: 'all 0.6s ease',
                  transform: 'translate(-50%, -50%)',
                  ...(isHovered && {
                      width: '120%',
                      height: '120%'
                  })
              }} />

              {/* Иконка */}
              <Box 
                  className="action-icon"
                  sx={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      background: alpha(actualColor, 0.1),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 20px auto',
                      transition: 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
                      border: `2px solid ${alpha(actualColor, 0.2)}`,
                      color: `${actualColor} !important`,
                      position: 'relative',
                      zIndex: 2
                  }}
              >
                  {React.cloneElement(icon, { 
                      sx: { 
                          fontSize: 34,
                          transition: 'all 0.3s ease'
                      } 
                  })}
                  
                  {/* Индикатор точки */}
                  <Box sx={{
                      position: 'absolute',
                      bottom: 6,
                      right: 6,
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: actualColor,
                      border: `2px solid ${theme.palette.background.paper}`,
                      transition: 'all 0.3s ease',
                      transform: isHovered ? 'scale(1.2)' : 'scale(1)'
                  }} />
              </Box>

              {/* Заголовок */}
              <Typography 
                  className="action-title"
                  variant="h6" 
                  fontWeight="bold"
                  sx={{ 
                      mb: 1.5,
                      transition: 'all 0.3s ease',
                      position: 'relative',
                      zIndex: 2,
                      background: isHovered ? `linear-gradient(45deg, ${actualColor}, ${alpha(actualColor, 0.8)})` : 'none',
                      backgroundClip: isHovered ? 'text' : 'none',
                      WebkitBackgroundClip: isHovered ? 'text' : 'none',
                      color: isHovered ? 'transparent' : 'text.primary'
                  }}
              >
                  {title}
              </Typography>

              {/* Подзаголовок */}
              <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ 
                      lineHeight: 1.5,
                      position: 'relative',
                      zIndex: 2,
                      transition: 'all 0.3s ease',
                      opacity: isHovered ? 0.9 : 0.7
                  }}
              >
                  {subtitle}
              </Typography>

              {/* Стрелка при наведении */}
              <Box sx={{
                  position: 'absolute',
                  bottom: 16,
                  right: 16,
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: alpha(actualColor, 0.1),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s ease',
                  opacity: isHovered ? 1 : 0,
                  transform: isHovered ? 'translateX(0)' : 'translateX(10px)',
                  color: actualColor
              }}>
                  →
              </Box>
          </Paper>
      </Grid>
  );
};

// Отдельный компонент-карточка для одного элемента статистики
const StatisticCard = ({ icon, endValue, label, suffix = '', color }) => {
  const theme = useTheme();
  const [displayCount, setDisplayCount] = useState(0);
  const duration = 2000; // Длительность анимации

  useEffect(() => {
      let start = 0;
      const end = parseInt(endValue, 10);
      if (start === end) {
          setDisplayCount(end); // Если значение не изменилось, просто устанавливаем его
          return;
      }

      const range = end - start;
      let stepTime = Math.abs(Math.floor(duration / range));
      if (stepTime < 5) stepTime = 5;

      const timer = setInterval(() => {
          const jump = Math.ceil(range / (duration / stepTime));
          start += jump;

          if (start >= end) {
              setDisplayCount(end);
              clearInterval(timer);
          } else {
              setDisplayCount(start);
          }
      }, stepTime);
      
      return () => clearInterval(timer);
  }, [endValue]);

  return (
      <Grid item xs={12} sm={6} md={3}>
          <Paper
              elevation={0}
              sx={{
                  minWidth: '300px',
                  p: 3,
                  borderRadius: 5,
                  textAlign: 'center',
                  height: '100%',
                  border: `1px solid ${alpha(color.main, 0.2)}`,
                  background: `linear-gradient(145deg, ${theme.palette.background.paper}, ${alpha(color.light, 0.1)})`,
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  minHeight: 220,
                  '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: `0 16px 40px ${alpha(color.main, 0.15)}`,
                  },
              }}
          >
              <Avatar sx={{ mx: 'auto', width: 64, height: 64, mb: 2, bgcolor: alpha(color.main, 0.1), color: color.dark }}>
                  {icon}
              </Avatar>
              <Typography variant="h3" component="p" fontWeight="bold" color={color.dark}>
                  {formatNumberWithSpaces(displayCount)}{suffix}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                  {label}
              </Typography>
          </Paper>
      </Grid>
  );
};


// Обновленный основной виджет статистики
const StatisticsWidget = () => {
  const theme = useTheme();

  // Настраиваем "живые" счетчики с разной скоростью
  const dynamicApplications = usePersistentIncrement('applicationsCounter', 5483, 1 * 60 * 60 * 1000); // +1 каждые 4 часа
  const dynamicUsers = usePersistentIncrement('activeUsersCounter', 97972, 0.5 * 60 * 60 * 1000); // +1 каждые 20 часов
  const dynamicInvestment = usePersistentIncrement('investmentCounter', 15340, 0.1 * 60 * 60 * 1000); // +1 BYN каждые 8 часов

  const stats = [
      {
          icon: <CheckCircleOutline sx={{ fontSize: 32 }} />,
          value: dynamicApplications,
          label: 'заявок выполнено',
          color: theme.palette.primary,
          gradient: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`
      },
      {
          icon: <Speed sx={{ fontSize: 32 }} />,
          value: 4,
          label: 'среднее время реакции',
          suffix: ' ч.',
          color: theme.palette.warning,
          gradient: `linear-gradient(135deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`
      },
      {
          icon: <PeopleAlt sx={{ fontSize: 32 }} />,
          value: dynamicUsers,
          label: 'активных пользователей',
          color: theme.palette.info,
          gradient: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`
      },
      {
          icon: <Savings sx={{ fontSize: 32 }} />,
          value: dynamicInvestment,
          label: 'вложено в благоустройство',
          suffix: ' BYN',
          color: theme.palette.success,
          gradient: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`
      },
  ];

  return (
      <Paper elevation={0} sx={{ 
          ...widgetPaperStyles(theme),
          background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.primary.light, 0.05)} 100%)`,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main}, ${theme.palette.success.main})`,
              backgroundSize: '200% 100%',
              animation: 'shimmer 3s ease-in-out infinite'
          }
      }}>
          {/* Декоративные элементы */}
          <Box sx={{
              position: 'absolute',
              top: -100,
              right: -100,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: alpha(theme.palette.primary.main, 0.03),
              zIndex: 0
          }} />
          
          <Box sx={{
              position: 'absolute',
              bottom: -50,
              left: -50,
              width: 150,
              height: 150,
              borderRadius: '50%',
              background: alpha(theme.palette.secondary.main, 0.02),
              zIndex: 0
          }} />

          <Box sx={{ position: 'relative', zIndex: 1 }}>
              {/* Заголовок с акцентом */}
              <Box sx={{ 
                  textAlign: 'center', 
                  mb: 6,
                  position: 'relative'
              }}>
                  <Typography 
                      variant="h4" 
                      fontWeight="bold" 
                      sx={{
                          background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                          backgroundClip: 'text',
                          WebkitBackgroundClip: 'text',
                          color: 'transparent',
                          display: 'inline-block',
                          mb: 1
                      }}
                  >
                      Наш дом в цифрах
                  </Typography>
                  <Typography 
                      variant="h6" 
                      color="text.secondary"
                      sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          gap: 1
                      }}
                  >
                      <Box sx={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          background: theme.palette.primary.main
                      }} />
                      Статистика за текущий месяц
                      <Box sx={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          background: theme.palette.primary.main
                      }} />
                  </Typography>
              </Box>

              {/* Карточки статистики */}
              <Grid container spacing={3} justifyContent="center">
                  {stats.map((stat, index) => (
                      <Grid item xs={12} sm={6} md={3} key={index}>
                          <Paper
                              elevation={0}
                              sx={{
                                  p: 3,
                                  height: '100%',
                                  width: '300px',
                                  background: `linear-gradient(135deg, ${alpha(stat.color.main, 0.05)} 0%, ${alpha(stat.color.main, 0.02)} 100%)`,
                                  border: `1px solid ${alpha(stat.color.main, 0.1)}`,
                                  borderRadius: 4,
                                  position: 'relative',
                                  overflow: 'hidden',
                                  transition: 'all 0.4s ease',
                                  cursor: 'pointer',
                                  '&:hover': {
                                      transform: 'translateY(-8px)',
                                      borderColor: alpha(stat.color.main, 0.3),
                                      boxShadow: `0 12px 40px ${alpha(stat.color.main, 0.15)}`,
                                      background: `linear-gradient(135deg, ${alpha(stat.color.main, 0.08)} 0%, ${alpha(stat.color.main, 0.04)} 100%)`,
                                      '& .stat-icon': {
                                          transform: 'scale(1.1)',
                                          background: stat.gradient,
                                          color: '#fff !important'
                                      },
                                      '& .stat-value': {
                                          background: `linear-gradient(45deg, ${stat.color.main}, ${stat.color.dark})`,
                                          backgroundClip: 'text',
                                          WebkitBackgroundClip: 'text',
                                          color: 'transparent',
                                      }
                                  }
                              }}
                          >
                              {/* Акцентная полоса */}
                              <Box sx={{
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  height: '3px',
                                  background: stat.gradient
                              }} />

                              {/* Иконка */}
                              <Box 
                                  className="stat-icon"
                                  sx={{
                                      width: 70,
                                      height: 70,
                                      borderRadius: '50%',
                                      background: alpha(stat.color.main, 0.1),
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      margin: '0 auto 16px auto',
                                      transition: 'all 0.4s ease',
                                      border: `2px solid ${alpha(stat.color.main, 0.2)}`,
                                      color: `${stat.color.main} !important`,
                                      position: 'relative'
                                  }}
                              >
                                  {stat.icon}
                                  <Box sx={{
                                      position: 'absolute',
                                      top: -2,
                                      right: -2,
                                      width: 20,
                                      height: 20,
                                      borderRadius: '50%',
                                      background: stat.gradient,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      color: '#fff',
                                      fontSize: '0.7rem',
                                      fontWeight: 'bold'
                                  }}>
                                      {index + 1}
                                  </Box>
                              </Box>

                              {/* Значение */}
                              <Typography 
                                  className="stat-value"
                                  variant="h3" 
                                  fontWeight="bold" 
                                  sx={{ 
                                      textAlign: 'center',
                                      mb: 1,
                                      color: stat.color.main,
                                      transition: 'all 0.4s ease',
                                      textShadow: `0 2px 8px ${alpha(stat.color.main, 0.2)}`,
                                      fontSize: { xs: '2.5rem', md: '3rem' }
                                  }}
                              >
                                  {stat.value}
                                  {stat.suffix && (
                                      <span style={{ fontSize: '1.5rem', marginLeft: '2px' }}>
                                          {stat.suffix}
                                      </span>
                                  )}
                              </Typography>

                              {/* Описание */}
                              <Typography 
                                  variant="body1" 
                                  color="text.secondary"
                                  sx={{ 
                                      textAlign: 'center',
                                      lineHeight: 1.4,
                                      fontWeight: '500'
                                  }}
                              >
                                  {stat.label}
                              </Typography>

                              {/* Индикатор роста */}
                              <Box sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 0.5,
                                  mt: 2,
                                  opacity: 0.7
                              }}>
                                  <Box sx={{
                                      width: 0,
                                      height: 0,
                                      borderLeft: '4px solid transparent',
                                      borderRight: '4px solid transparent',
                                      borderBottom: `6px solid ${stat.color.main}`
                                  }} />
                                  <Typography variant="caption" color={stat.color.main} fontWeight="bold">
                                    Растет в реальном времени
                                  </Typography>
                              </Box>
                          </Paper>
                      </Grid>
                  ))}
              </Grid>

              {/* Футер с общей информацией */}
              <Box sx={{ 
                  mt: 4,
                  p: 3,
                  borderRadius: 3,
                  background: alpha(theme.palette.primary.main, 0.03),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                  textAlign: 'center'
              }}>
                  <Typography variant="body2" color="text.secondary">
                      📈 <strong>Живая статистика</strong> - цифры обновляются в реальном времени
                  </Typography>
              </Box>
          </Box>
      </Paper>
  );
};
// Helper для форматирования чисел (1234567 -> 1 234 567)
const formatNumberWithSpaces = (num) => {
  if (!num) return '0';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

/**
* КАСТОМНЫЙ ХУК для "живого" счетчика, который не сбрасывается.
* Он использует localStorage для сохранения прогресса между сессиями.
*/
const usePersistentIncrement = (storageKey, baseValue, intervalMs) => {
  const [currentValue, setCurrentValue] = useState(baseValue);

  useEffect(() => {
      const calculateValue = () => {
          const savedData = localStorage.getItem(storageKey);
          let initialValue = baseValue;
          let startTime = Date.now();
          let parsedData = null;

          if (savedData) {
              parsedData = JSON.parse(savedData);
          }

          // ---> ГЛАВНОЕ ИЗМЕНЕНИЕ ЗДЕСЬ <---
          // Условие для сброса: если данных нет ИЛИ базовое значение в коде не совпадает с сохраненным
          if (!parsedData || parsedData.baseValue !== baseValue) {
              // Сбрасываем счетчик: используем новые данные из кода и сохраняем их
              localStorage.setItem(storageKey, JSON.stringify({ baseValue, startTime }));
              initialValue = baseValue;
          } else {
              // Иначе, продолжаем с того места, где остановились
              initialValue = parsedData.baseValue;
              startTime = parsedData.startTime;
          }

          const elapsedTime = Date.now() - startTime;
          const increments = Math.floor(elapsedTime / intervalMs);
          return initialValue + increments;
      };
      
      setCurrentValue(calculateValue());

      const timer = setInterval(() => {
          setCurrentValue(calculateValue());
      }, 60000); // Проверяем раз в минуту

      return () => clearInterval(timer);
  }, [storageKey, baseValue, intervalMs]);

  return currentValue;
};



// --- НОВЫЙ КОМПОНЕНТ для одной карточки с анимацией ---
const DynamicStatCard = ({ label, endValue, icon, color }) => {
  const theme = useTheme();
  const [displayCount, setDisplayCount] = useState(0);
  const duration = 1500; // Длительность анимации в мс

  useEffect(() => {
      let start = 0;
      // Чтобы избежать деления на ноль и обеспечить анимацию
      const end = parseInt(endValue, 10);
      if (start === end) return;

      const range = end - start;
      const incrementTime = duration / range;

      const timer = setInterval(() => {
          start += 1;
          setDisplayCount(start);
          if (start === end) clearInterval(timer);
      }, incrementTime);
      
      // Если endValue очень большое, анимация может быть слишком быстрой.
      // Поэтому мы можем установить минимальное время для интервала.
      if (incrementTime < 0.1) {
          clearInterval(timer);
          // Если анимация слишком быстрая, просто "прыгаем" к конечному значению
          const jumpTimer = setInterval(() => {
              const jump = Math.ceil(range / (duration / 50));
              start += jump;
              if (start >= end) {
                  setDisplayCount(end);
                  clearInterval(jumpTimer);
              } else {
                  setDisplayCount(start);
              }
          }, 50);
           return () => clearInterval(jumpTimer);
      }

      return () => clearInterval(timer);
  }, [endValue]);


  return (
      <Paper
          elevation={0}
          sx={{
              width: '500px',
              p: 4,
              borderRadius: 5,
              textAlign: 'center',
              height: '100%',
              position: 'relative',
              overflow: 'hidden',
              border: `1px solid ${alpha(color.main, 0.2)}`,
              background: `linear-gradient(145deg, ${theme.palette.background.paper}, ${alpha(color.light, 0.1)})`,
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: `0 16px 40px ${alpha(color.main, 0.15)}`,
              },
          }}
      >
          <Box sx={{
              position: 'absolute',
              top: '-50%', left: '-50%', width: '200%', height: '200%',
              background: `radial-gradient(circle, ${alpha(color.main, 0.1)} 0%, transparent 40%)`,
              animation: 'spin 20s linear infinite',
              '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } }
          }}/>
          
          <Stack spacing={2} alignItems="center" sx={{ position: 'relative', zIndex: 1 }}>
              <Avatar sx={{ width: 72, height: 72, bgcolor: alpha(color.main, 0.1), color: color.dark }}>
                  {icon}
              </Avatar>
              <Typography variant="h6" fontWeight="600" color="text.secondary">
                  {label}
              </Typography>
              <Typography variant="h2" component="p" fontWeight="bold" sx={{ color: color.dark }}>
                  {/* Отображаем анимированное значение */}
                  {formatNumberWithSpaces(displayCount)}
              </Typography>
          </Stack>
      </Paper>
  );
};


// --- Обновленный основной виджет ---
// --- Обновленный основной виджет ---
const ActionSummaryWidget = () => {
  const theme = useTheme();

  const dynamicParticipants = usePersistentIncrement('participantsCounter', 213487, 3.5 * 60 * 60 * 1000);
  const dynamicProblems = usePersistentIncrement('problemsCounter', 347222, 1 * 60 * 60 * 1000);

  const summaryData = [
      {
          label: 'Проблем решено',
          value: dynamicProblems,
          icon: <CheckCircleOutline sx={{ fontSize: '2.5rem' }} />,
          color: theme.palette.primary,
          gradient: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          description: 'Эффективное решение вопросов',
          trend: '+12% за месяц'
      },
      {
          label: 'Граждан участвует',
          value: dynamicParticipants,
          icon: <PeopleAltOutlined sx={{ fontSize: '2.5rem' }} />,
          color: theme.palette.success,
          gradient: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
          description: 'Активное сообщество',
          trend: '+8% за месяц'
      }
  ];

  return (
      <Box sx={{ position: 'relative' }}>
          {/* Декоративный фон */}
          <Box sx={{
              position: 'absolute',
              top: -30,
              left: '50%',
              transform: 'translateX(-50%)',
              width: '80%',
              height: 100,
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, transparent 100%)`,
              borderRadius: '50%',
              filter: 'blur(20px)',
              zIndex: 0
          }} />
          
          <Grid container spacing={4} sx={{ justifyContent: 'center', position: 'relative', zIndex: 1 }}>
              {summaryData.map((item, index) => (
                  <Grid item key={index} xs={12} md={6}>
                      <Paper
                          elevation={0}
                          sx={{
                              p: 4,
                              height: '100%',
                              background: `linear-gradient(145deg, ${alpha(theme.palette.background.paper, 0.95)} 0%, ${alpha(item.color.main, 0.03)} 100%)`,
                              border: `2px solid ${alpha(item.color.main, 0.1)}`,
                              borderRadius: 4,
                              position: 'relative',
                              overflow: 'hidden',
                              transition: 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
                              cursor: 'pointer',
                              '&:hover': {
                                  transform: 'translateY(-6px)',
                                  borderColor: alpha(item.color.main, 0.3),
                                  boxShadow: `0 20px 40px ${alpha(item.color.main, 0.15)}`,
                                  background: `linear-gradient(145deg, ${alpha(theme.palette.background.paper, 0.98)} 0%, ${alpha(item.color.main, 0.06)} 100%)`,
                                  '&::before': {
                                      transform: 'scaleX(1)'
                                  },
                                  '& .summary-icon': {
                                      transform: 'scale(1.15) rotate(5deg)',
                                      background: item.gradient,
                                      color: '#fff !important',
                                      boxShadow: `0 8px 25px ${alpha(item.color.main, 0.4)}`
                                  },
                                  '& .summary-value': {
                                      background: `linear-gradient(45deg, ${item.color.main}, ${item.color.dark})`,
                                      backgroundClip: 'text',
                                      WebkitBackgroundClip: 'text',
                                      color: 'transparent',
                                  }
                              },
                              '&::before': {
                                  content: '""',
                                  position: 'absolute',
                                  bottom: 0,
                                  left: 0,
                                  right: 0,
                                  height: '4px',
                                  background: item.gradient,
                                  transform: 'scaleX(0.7)',
                                  transition: 'transform 0.4s ease',
                                  zIndex: 1
                              }
                          }}
                      >
                          {/* Декоративные элементы */}
                          <Box sx={{
                              position: 'absolute',
                              top: -20,
                              right: -20,
                              width: 80,
                              height: 80,
                              borderRadius: '50%',
                              background: alpha(item.color.main, 0.05),
                              transition: 'all 0.6s ease'
                          }} />
                          
                          <Box sx={{
                              position: 'absolute',
                              bottom: -10,
                              left: -10,
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              background: alpha(item.color.main, 0.03),
                              transition: 'all 0.6s ease'
                          }} />

                          <Box sx={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: 3,
                              position: 'relative',
                              zIndex: 2 
                          }}>
                              {/* Иконка */}
                              <Box 
                                  className="summary-icon"
                                  sx={{
                                      width: 90,
                                      height: 90,
                                      borderRadius: '50%',
                                      background: alpha(item.color.main, 0.1),
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      transition: 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
                                      border: `2px solid ${alpha(item.color.main, 0.2)}`,
                                      color: `${item.color.main} !important`,
                                      flexShrink: 0,
                                      position: 'relative'
                                  }}
                              >
                                  {item.icon}
                                  
                                  {/* Анимированная точка */}
                                  <Box sx={{
                                      position: 'absolute',
                                      top: 8,
                                      right: 8,
                                      width: 16,
                                      height: 16,
                                      borderRadius: '50%',
                                      background: item.gradient,
                                      border: `2px solid ${theme.palette.background.paper}`,
                                      animation: 'pulse 2s infinite'
                                  }} />
                              </Box>

                              {/* Контент */}
                              <Box sx={{ flex: 1 }}>
                                  {/* Значение */}
                                  <Typography 
                                      className="summary-value"
                                      variant="h2" 
                                      fontWeight="bold" 
                                      sx={{ 
                                          mb: 1,
                                          color: item.color.main,
                                          transition: 'all 0.4s ease',
                                          textShadow: `0 2px 10px ${alpha(item.color.main, 0.2)}`,
                                          lineHeight: 1.1,
                                          fontSize: { xs: '2.5rem', md: '3.5rem' }
                                      }}
                                  >
                                      {item.value.toLocaleString()}
                                  </Typography>

                                  {/* Заголовок */}
                                  <Typography 
                                      variant="h5" 
                                      fontWeight="bold"
                                      sx={{ 
                                          mb: 1,
                                          background: `linear-gradient(45deg, ${item.color.main}, ${alpha(item.color.main, 0.8)})`,
                                          backgroundClip: 'text',
                                          WebkitBackgroundClip: 'text',
                                          color: 'transparent'
                                      }}
                                  >
                                      {item.label}
                                  </Typography>

                                  {/* Описание */}
                                  <Typography 
                                      variant="body1" 
                                      color="text.secondary"
                                      sx={{ 
                                          mb: 2,
                                          lineHeight: 1.4
                                      }}
                                  >
                                      {item.description}
                                  </Typography>

                                  {/* Тренд и индикатор */}
                                  <Box sx={{ 
                                      display: 'flex', 
                                      alignItems: 'center', 
                                      gap: 2 
                                  }}>
                                      <Box sx={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: 0.5,
                                          px: 1.5,
                                          py: 0.5,
                                          borderRadius: 3,
                                          background: alpha(item.color.main, 0.1),
                                          border: `1px solid ${alpha(item.color.main, 0.2)}`
                                      }}>
                                          <Box sx={{
                                              width: 0,
                                              height: 0,
                                              borderLeft: '4px solid transparent',
                                              borderRight: '4px solid transparent',
                                              borderBottom: `6px solid ${item.color.main}`
                                          }} />
                                          <Typography variant="caption" fontWeight="bold" color={item.color.main}>
                                              {item.trend}
                                          </Typography>
                                      </Box>
                                      
                                      <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                        Живые данные
                                      </Typography>
                                  </Box>
                              </Box>
                          </Box>

                          {/* Индикатор обновления */}
                          <Box sx={{
                              position: 'absolute',
                              top: 16,
                              right: 16,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5
                          }}>
                              <Box sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  background: item.color.main,
                                  animation: 'pulse 1.5s infinite'
                              }} />
                              <Typography variant="caption" color="text.secondary" fontWeight="medium">
                                Live
                              </Typography>
                          </Box>
                      </Paper>
                  </Grid>
              ))}
          </Grid>

          {/* Общая статистика внизу */}
          <Box sx={{ 
              textAlign: 'center', 
              mt: 4,
              p: 3,
              borderRadius: 3,
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.success.main, 0.05)} 100%)`,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
          }}>
              <Typography variant="body2" color="text.secondary">
                  🌟 <strong>Общий прогресс:</strong> Более {((dynamicProblems + dynamicParticipants) / 1000).toFixed(0)}K позитивных изменений в сообществе
              </Typography>
          </Box>
      </Box>
  );
};

/**
* КОМПОНЕНТ №2: Промо-баннер
* В стиле акции "Зеленый двор вместе"
*/
const PromoBannerWidget = () => {
  const theme = useTheme();

  // Запускаем "живые" счетчики для деревьев и кустарников
  // Одно дерево каждые 3 часов
  const dynamicTrees = usePersistentIncrement('plantedTreesCounter', 40623, 3 * 60 * 60 * 1000); 
  // Один кустарник каждые 1 часа
  const dynamicBushes = usePersistentIncrement('plantedBushesCounter', 256579, 1 * 60 * 60 * 1000);

  // Вспомогательный компонент для "механического" счетчика с анимацией
  const AnimatedMechanicalCounter = ({ endValue }) => {
      const [displayValue, setDisplayValue] = useState(0);

      useEffect(() => {
          let start = 0;
          const end = parseInt(endValue, 10);
          const duration = 2000; // 2 секунды на анимацию
          if (end === start) return;

          const range = end - start;
          let stepTime = Math.abs(Math.floor(duration / range));
          
          // Ограничение, чтобы анимация не была слишком быстрой на больших числах
          if (stepTime < 5) stepTime = 5;

          const timer = setInterval(() => {
              const jump = Math.ceil(range / (duration / stepTime));
              start += jump;

              if (start >= end) {
                  setDisplayValue(end);
                  clearInterval(timer);
              } else {
                  setDisplayValue(start);
              }
          }, stepTime);

          return () => clearInterval(timer);
      }, [endValue]);

      return (
          <Stack direction="row" spacing={0.5} sx={{
              bgcolor: 'rgba(0,0,0,0.1)', p: 0.5, borderRadius: 1,
              border: '1px solid rgba(255,255,255,0.2)'
          }}>
              {String(Math.floor(displayValue)).padStart(6, '0').split('').map((digit, i) => (
                  <Box key={i} sx={{
                      bgcolor: '#fff', color: 'success.dark', width: 28, height: 40,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      borderRadius: '4px', fontSize: '1.5rem', fontWeight: 'bold',
                  }}>
                      {digit}
                  </Box>
              ))}
          </Stack>
      );
  };

  return (
      <Paper elevation={0} sx={{ 
          ...widgetPaperStyles(theme), 
          p: 0, overflow: 'hidden',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          background: theme.palette.success.main,
          animation: `${fadeIn} 1s ease-out`, // Анимация появления
      }}>
          {/* Левая, синяя часть */}
          <Box sx={{
              bgcolor: 'primary.main',
              color: '#fff',
              p: { xs: 3, md: 4 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              minWidth: { xs: '100%', md: '50%' },
              clipPath: { md: 'polygon(0 0, 100% 0, 85% 100%, 0% 100%)' }
          }}>
              <Typography variant="h5" fontWeight="bold">Спасибо, Беларусы!</Typography>
              <Typography variant="body1">Благодарим всех участников акции "Зеленый двор вместе!"</Typography>
          </Box>

          {/* Правая, зеленая часть */}
          <Stack 
            direction="column" // Изменено для лучшего центрирования
            spacing={2}
            alignItems="center"
            justifyContent="center"
            sx={{
                color: '#fff',
                width: '100%',
                p: { xs: 3, md: 2 },
                ml: { md: -8 }
            }}
          >
              <Typography variant="overline">Всего высажено по стране:</Typography>
              
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="center">
                  <Stack alignItems="center">
                      <Avatar sx={{ mb: 1, bgcolor: 'rgba(255,255,255,0.8)', color: 'success.dark' }}>
                          <Park /> 
                      </Avatar>
                      <AnimatedMechanicalCounter endValue={dynamicTrees} />
                  </Stack>
                  <Stack alignItems="center">
                      <Avatar sx={{ mb: 1, bgcolor: 'rgba(255,255,255,0.8)', color: 'success.dark' }}>
                          <Grass />
                      </Avatar>
                      <AnimatedMechanicalCounter endValue={dynamicBushes} />
                  </Stack>
              </Stack>
          </Stack>
      </Paper>
  );
};

// Блок "Что такое HomeHub?"
const AboutHomeHubWidget = () => {
  const theme = useTheme();
  return (
      <Paper elevation={0} sx={{ 
        ...widgetPaperStyles(theme), 
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.light, 0.1)} 0%, ${alpha(theme.palette.secondary.light, 0.1)} 100%)`,
        border: `2px solid ${alpha(theme.palette.primary.main, 0.1)}`
      }}>
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={4}>
            <Box 
              component="img" 
              src="/logo.png"
              alt="HomeHub Logo"
              sx={{ width: '100%', maxWidth: 220, mx: 'auto', display: 'block', height: 'auto', borderRadius: 4, boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}
            />
          </Grid>
          <Grid item xs={12} md={8}>
            <Typography variant="h4" fontWeight="bold" gutterBottom color="primary.dark">
              Что такое HomeHub?
            </Typography>

            <Typography variant="body1" paragraph sx={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
              <strong>HomeHub</strong> — это инновационная цифровая экосистема для вашего дома. Мы создали единую платформу, которая объединяет жителей, управляющую компанию и сервисные службы, чтобы сделать вашу жизнь проще и комфортнее. Забудьте о звонках в диспетчерскую и очередях в кассу — теперь все бытовые вопросы можно решить онлайн.
            </Typography>
            <Typography variant="body1" paragraph sx={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
              Наша миссия — предоставить вам полный контроль над вашим домом. С помощью HomeHub вы можете в несколько кликов передать показания счетчиков, оплатить коммунальные услуги без комиссии, создать заявку на ремонт или узнать последние новости вашего жилого комплекса. Мы стремимся к максимальной прозрачности и эффективности в управлении домом.
            </Typography>

            <Stack direction={{xs: 'column', sm: 'row'}} spacing={2} sx={{ mt: 3 }}>
              <Button component={Link} to="/about" variant="contained" endIcon={<ArrowForward />} size="large">Узнать больше</Button>
              <Button component={Link} to="/services" variant="outlined" size="large">Все возможности</Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>
  );
};

// Широкий виджет погоды (ИЗМЕНЕНО: теперь всегда на всю ширину)
const WeatherWidget = ({ city, onCityChange, weather, loading }) => {
  const theme = useTheme();
  const [isHovered, setIsHovered] = useState(false);

  const getWeatherBackground = () => {
      if (!weather) return `linear-gradient(135deg, ${theme.palette.grey[300]}, ${theme.palette.grey[400]})`;
      const condition = weather.current.condition.text.toLowerCase();
      if (condition.includes('солнечно') || condition.includes('ясно')) return 'linear-gradient(135deg, #FFD700 0%, #FF8C00 50%, #FF4500 100%)';
      if (condition.includes('дождь') || condition.includes('гроза')) return 'linear-gradient(135deg, #2C3E50 0%, #34495E 50%, #1A252F 100%)';
      if (condition.includes('облачно') || condition.includes('пасмурно')) return 'linear-gradient(135deg, #87CEEB 0%, #B0C4DE 50%, #778899 100%)';
      if (condition.includes('снег') || condition.includes('снежно')) return 'linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 50%, #90CAF9 100%)';
      return `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 50%, ${theme.palette.primary.dark} 100%)`;
  };

  const getWeatherIconSize = () => {
      return isHovered ? '140' : '128';
  };

  return (
      <Paper 
          elevation={0} 
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          sx={{
              ...widgetPaperStyles(theme),
              position: 'relative', 
              overflow: 'hidden', 
              color: '#fff',
              background: getWeatherBackground(), 
              transition: 'all 0.5s ease',
              cursor: 'pointer',
              '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 12px 40px ${alpha('#000', 0.25)}`,
                  '&::before': {
                      opacity: 1,
                      transform: 'scale(1.1)'
                  }
              },
              '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: `linear-gradient(45deg, ${alpha('#fff', 0.05)} 0%, ${alpha('#000', 0.05)} 100%)`,
                  opacity: 0.7,
                  transition: 'all 0.5s ease',
                  zIndex: 1
              }
          }}
      >
          {/* Декоративные элементы */}
          <Box sx={{
              position: 'absolute',
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: alpha('#fff', 0.1),
              transition: 'all 0.8s ease',
              transform: isHovered ? 'scale(1.2)' : 'scale(1)'
          }} />
          
          <Box sx={{
              position: 'absolute',
              bottom: -30,
              left: -30,
              width: 150,
              height: 150,
              borderRadius: '50%',
              background: alpha('#fff', 0.05),
              transition: 'all 0.6s ease',
              transform: isHovered ? 'scale(1.3)' : 'scale(1)'
          }} />

          <Box sx={{ position: 'relative', zIndex: 2 }}>
              <Stack spacing={3}>
                  {/* Заголовок и выбор города */}
                  <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                      <Typography 
                          variant="h5" 
                          fontWeight="bold"
                          sx={{
                              textShadow: '2px 2px 8px rgba(0,0,0,0.5)',
                              color: '#fff', // Просто белый цвет вместо градиента
                              transition: 'all 0.3s ease',
                              transform: isHovered ? 'translateX(5px)' : 'translateX(0)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                          }}
                      >
                          <span style={{ fontSize: '1.2em' }}>🌤️</span>
                          Погода в г. {city}
                      </Typography>
                      <TextField
                          select 
                          size="small" 
                          value={city} 
                          onChange={(e) => onCityChange(e.target.value)}
                          variant="outlined"
                          sx={{
                              minWidth: 140,
                              transition: 'all 0.3s ease',
                              transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                              '.MuiOutlinedInput-root': { 
                                  color: '#fff', 
                                  background: alpha('#fff', 0.1),
                                  backdropFilter: 'blur(10px)',
                                  '& fieldset': { 
                                      borderColor: alpha('#fff', 0.3),
                                      transition: 'border-color 0.3s ease'
                                  }, 
                                  '&:hover fieldset': { 
                                      borderColor: alpha('#fff', 0.6),
                                      background: alpha('#fff', 0.15)
                                  }, 
                                  '&.Mui-focused fieldset': { 
                                      borderColor: '#fff',
                                      background: alpha('#fff', 0.2)
                                  } 
                              },
                              '.MuiSvgIcon-root': { color: '#fff' },
                              '.MuiSelect-select': { py: 1 }
                          }}
                      >
                          {['Минск', 'Брест', 'Гомель', 'Гродно', 'Могилев', 'Витебск'].map(o => (
                              <MenuItem key={o} value={o} sx={{ color: 'text.primary' }}>
                                  {o}
                              </MenuItem>
                          ))}
                      </TextField>
                  </Box>

                  {loading ? (
                      <Box sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          height: 150 
                      }}>
                          <CircularProgress 
                              sx={{ 
                                  color: alpha('#fff', 0.9), // Более яркий цвет для лоадера
                                  width: '60px !important',
                                  height: '60px !important'
                              }} 
                          />
                      </Box>
                  ) : weather ? (
                      <Grid container alignItems="center" spacing={{ xs: 2, md: 4 }}>
                          {/* Иконка погоды */}
                          <Grid item xs={12} sm={4} sx={{ textAlign: 'center' }}>
                              <Box sx={{
                                  transition: 'all 0.5s ease',
                                  transform: isHovered ? 'scale(1.1) rotate(5deg)' : 'scale(1) rotate(0deg)',
                                  filter: isHovered ? 'drop-shadow(0 8px 20px rgba(255,255,255,0.3))' : 'drop-shadow(0 4px 12px rgba(0,0,0,0.3))'
                              }}>
                                  <img 
                                      src={`https:${weather.current.condition.icon.replace('64x64', '128x128')}`} 
                                      alt={weather.current.condition.text} 
                                      width={getWeatherIconSize()} 
                                      height={getWeatherIconSize()} 
                                  />
                              </Box>
                              <Typography 
                                  variant="h6" 
                                  sx={{ 
                                      textTransform: 'capitalize', 
                                      mt: 1,
                                      textShadow: '1px 1px 6px rgba(0,0,0,0.5)',
                                      transition: 'all 0.3s ease',
                                      opacity: isHovered ? 1 : 0.95,
                                      color: '#fff',
                                      fontWeight: '600'
                                  }}
                              >
                                  {weather.current.condition.text}
                              </Typography>
                          </Grid>

                          {/* Основная информация */}
                          <Grid item xs={12} sm={8}>
                              <Typography 
                                  variant="h1" 
                                  fontWeight="bold" 
                                  sx={{ 
                                      textShadow: '3px 3px 15px rgba(0,0,0,0.6)', 
                                      fontSize: { xs: '4rem', md: '5.5rem' },
                                      color: '#fff', // Просто белый цвет
                                      background: 'none', // Убираем градиент
                                      transition: 'all 0.3s ease',
                                      transform: isHovered ? 'scale(1.02)' : 'scale(1)',
                                      lineHeight: 1.1
                                  }}
                              >
                                  {Math.round(weather.current.temp_c)}°C
                              </Typography>
                              
                              {/* Дополнительные параметры */}
                              <Stack 
                                  direction="row" 
                                  spacing={3} 
                                  sx={{ 
                                      color: alpha('#fff', 0.95), // Более яркий текст
                                      flexWrap: 'wrap', 
                                      gap: 2,
                                      mt: 3 
                                  }}
                              >
                                  {[
                                      { icon: <Thermostat sx={{ color: '#fff' }} />, text: `Ощущается: ${Math.round(weather.current.feelslike_c)}°C` },
                                      { icon: <Opacity sx={{ color: '#fff' }} />, text: `Влажность: ${weather.current.humidity}%` },
                                      { icon: <Air sx={{ color: '#fff' }} />, text: `Ветер: ${weather.current.wind_kph} км/ч` },
                                      { icon: <span style={{ color: '#fff', fontSize: '1.2em' }}>🌡️</span>, text: `Давление: ${weather.current.pressure_mb} мбар` }
                                  ].map((item, index) => (
                                      <Box 
                                          key={index}
                                          display="flex" 
                                          alignItems="center" 
                                          gap={1}
                                          sx={{
                                              transition: 'all 0.3s ease',
                                              transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
                                              opacity: isHovered ? 1 : 0.95
                                          }}
                                      >
                                          <Box sx={{ 
                                              transition: 'all 0.3s ease',
                                              transform: isHovered ? 'scale(1.2)' : 'scale(1)'
                                          }}>
                                              {item.icon}
                                          </Box>
                                          <Typography 
                                              variant="body1" 
                                              sx={{ 
                                                  textShadow: '1px 1px 4px rgba(0,0,0,0.4)',
                                                  fontSize: '0.95rem',
                                                  fontWeight: '500'
                                              }}
                                          >
                                              {item.text}
                                          </Typography>
                                      </Box>
                                  ))}
                              </Stack>
                          </Grid>
                      </Grid>
                  ) : (
                      <Alert 
                          severity="warning" 
                          sx={{
                              background: alpha(theme.palette.warning.main, 0.2),
                              color: '#fff',
                              border: `1px solid ${alpha(theme.palette.warning.main, 0.4)}`,
                              backdropFilter: 'blur(10px)',
                              textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                          }}
                      >
                          Не удалось загрузить данные о погоде.
                      </Alert>
                  )}
              </Stack>
          </Box>
      </Paper>
  );
};

// Виджет Контакты и Новости 50/50 (ИЗМЕНЕНО: теперь всегда на всю ширину)
const ContactsAndNewsWidget = ({ posts, loading }) => {
    const theme = useTheme();

    const contactItems = [
        { icon: <PhoneIcon />, title: "Диспетчерская", time: "8:00 - 22:00", phone: "+375 (29) 123-45-67", colorPath: "primary.main" },
        { icon: <WarningIcon />, title: "Аварийная", time: "Круглосуточно", phone: "+375 (33) 987-65-43", colorPath: "error.main" },
        { icon: <BusinessIcon />, title: "Приемная УК", time: "Пн-Пт 9:00-18:00", phone: "+375 (17) 234-56-78", colorPath: "success.main" },
    ];
    
    return (
        <Paper elevation={0} sx={{...widgetPaperStyles(theme), p: 0, overflow: 'hidden'}}>
            <Grid container>
                {/* КОНТАКТЫ (50%) */}
<Grid item xs={12} md={6} sx={{ 
    p: { xs: 2, md: 4 }, 
    width: '50%', 
    borderRight: { md: `1px solid ${theme.palette.divider}` },
    background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)} 0%, ${alpha(theme.palette.secondary.light, 0.03)} 100%)`
}}>
    {/* Заголовок с акцентом */}
    <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        mb: 3,
        pb: 2,
        borderBottom: `2px solid ${alpha(theme.palette.secondary.main, 0.1)}`
    }}>
        <Typography 
            variant="h5" 
            fontWeight="bold"
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                background: `linear-gradient(45deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent'
            }}
        >
            <Box sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: `linear-gradient(45deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`,
                flexShrink: 0
            }} />
            Важные контакты
        </Typography>
        
        {/* Индикатор доступности */}
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.5,
            py: 0.5,
            borderRadius: 3,
            background: alpha(theme.palette.success.main, 0.1),
            border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`
        }}>
            <Box sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: theme.palette.success.main,
                animation: 'pulse 2s infinite'
            }} />
            <Typography variant="caption" fontWeight="bold" color="success.main">
                Онлайн
            </Typography>
        </Box>
    </Box>

    <Stack spacing={2.5}>
        {contactItems.map((item, index) => {
            const itemColor = get(theme.palette, item.colorPath, theme.palette.grey[500]);
            return (
                <Paper 
                    key={item.title} 
                    variant="outlined" 
                    sx={{ 
                        p: 3, 
                        borderRadius: 3, 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 3,
                        background: `linear-gradient(135deg, ${alpha(itemColor, 0.08)} 0%, ${alpha(theme.palette.background.paper, 0.8)} 100%)`,
                        border: `1px solid ${alpha(itemColor, 0.2)}`,
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'all 0.3s ease',
                        '&:before': {
                            content: '""',
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: 4,
                            background: `linear-gradient(45deg, ${itemColor}, ${alpha(itemColor, 0.7)})`,
                            opacity: 0.8
                        },
                        '&:hover': {
                            transform: 'translateY(-2px)',
                            borderColor: alpha(itemColor, 0.4),
                            boxShadow: `0 8px 25px ${alpha(itemColor, 0.15)}`,
                            '&:before': {
                                width: 6,
                                opacity: 1
                            }
                        }
                    }}
                >
                    {/* Аватар с анимацией */}
                    <Box sx={{ position: 'relative' }}>
                        <Avatar 
                            sx={{ 
                                bgcolor: itemColor, 
                                color: '#fff', 
                                width: 56, 
                                height: 56,
                                fontSize: '1.2rem',
                                fontWeight: 'bold',
                                boxShadow: `0 4px 12px ${alpha(itemColor, 0.3)}`,
                                transition: 'all 0.3s ease'
                            }}
                        >
                            {item.icon}
                        </Avatar>
                        
                        {/* Индикатор статуса */}
                        <Box sx={{
                            position: 'absolute',
                            bottom: -2,
                            right: -2,
                            width: 16,
                            height: 16,
                            borderRadius: '50%',
                            bgcolor: theme.palette.background.paper,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Box sx={{
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                bgcolor: item.isOnline ? theme.palette.success.main : theme.palette.grey[400],
                                animation: item.isOnline ? 'pulse 2s infinite' : 'none'
                            }} />
                        </Box>
                    </Box>

                    {/* Информация */}
                    <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                            <Typography variant="h6" fontWeight="bold" sx={{ fontSize: '1.1rem' }}>
                                {item.title}
                            </Typography>
                            
                            {/* Бейдж приоритета */}
                            {item.isPriority && (
                                <Box sx={{
                                    px: 1,
                                    py: 0.25,
                                    borderRadius: 2,
                                    background: alpha(theme.palette.warning.main, 0.1),
                                    border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`
                                }}>
                                    <Typography variant="caption" fontWeight="bold" color="warning.main">
                                        Важно
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                        
                        <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 0.5,
                                mb: 1 
                            }}
                        >
                            <span>🕒</span>
                            {item.time}
                        </Typography>
                        
                        <Typography 
                            variant="body1" 
                            fontWeight="medium" 
                            sx={{ 
                                fontSize: '1.05rem',
                                color: itemColor,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1
                            }}
                        >
                            <Box sx={{
                                width: 4,
                                height: 4,
                                borderRadius: '50%',
                                background: itemColor
                            }} />
                            {item.phone}
                        </Typography>
                        
                        {/* Дополнительная информация */}
                        {item.description && (
                            <Typography 
                                variant="caption" 
                                color="text.secondary"
                                sx={{ 
                                    mt: 0.5,
                                    display: 'block',
                                    fontStyle: 'italic'
                                }}
                            >
                                {item.description}
                            </Typography>
                        )}
                    </Box>

                    {/* Кнопка действия */}
                    <Button
                        variant="outlined"
                        size='medium'
                        sx={{
                          minHeight: '40px',
                            minWidth: 'auto',
                            px: 2,
                            borderRadius: 2,
                            borderColor: alpha(itemColor, 0.3),
                            color: itemColor,
                            '&:hover': {
                                borderColor: itemColor,
                                background: alpha(itemColor, 0.1)
                            }
                        }}
                        onClick={() => {
                            // Действие при клике (звонок, сообщение и т.д.)
                            window.location.href = `tel:${item.phone}`;
                        }}
                    >
                        📞
                    </Button>
                </Paper>
            );
        })}
    </Stack>

    {/* Футер с общей информацией */}
    <Box sx={{ 
        mt: 3, 
        p: 2.5, 
        borderRadius: 3,
        background: alpha(theme.palette.primary.main, 0.05),
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        textAlign: 'center'
    }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            ⚡ Среднее время ответа: <strong>2-3 минуты</strong>
        </Typography>
        <Typography variant="caption" color="text.secondary">
            📧 Альтернативная связь: 51ufumiz@gmail.com
        </Typography>
    </Box>
</Grid>
{/* НОВОСТИ (50%) */}
<Grid item xs={12} md={6} sx={{ 
    p: { xs: 2, md: 4 }, 
    width: '50%', 
    background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)} 0%, ${alpha(theme.palette.primary.light, 0.03)} 100%)`,
    borderLeft: { md: `1px solid ${theme.palette.divider}` }
}}>
    {/* Заголовок с акцентом */}
    <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        mb: 3,
        pb: 2,
        borderBottom: `2px solid ${alpha(theme.palette.primary.main, 0.1)}`
    }}>
        <Typography 
            variant="h5" 
            fontWeight="bold" 
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent'
            }}
        >
            <Box sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                flexShrink: 0
            }} />
            Последние новости
        </Typography>
        
        {/* Счетчик новостей */}
        {!loading && (
            <Box sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: 3,
                background: alpha(theme.palette.primary.main, 0.1),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
            }}>
                <Typography variant="caption" fontWeight="bold" color="primary.main">
                    {posts.length} новостей
                </Typography>
            </Box>
        )}
    </Box>
    
        {/* Список новостей */}
        <Stack spacing={2.5}>
            {loading ? (
                [...Array(3)].map((_, i) => (
                    <Box 
                        key={i} 
                        sx={{ 
                            p: 2.5, 
                            borderRadius: 3, 
                            background: theme.palette.background.paper,
                            border: `1px solid ${theme.palette.divider}`,
                            animation: 'pulse 2s infinite'
                        }}
                    >
                        <Skeleton variant="rounded" height={20} width="80%" sx={{ mb: 1.5 }} />
                        <Skeleton variant="rounded" height={16} width="100%" sx={{ mb: 1 }} />
                        <Skeleton variant="rounded" height={16} width="60%" />
                    </Box>
                ))
            ) : (
                posts.map((post, index) => (
                    <ButtonBase 
                        component={Link} 
                        to={`/blog`} 
                        key={post.id} 
                        sx={{
                            width: '100%', 
                            p: 2.5, 
                            borderRadius: 3, 
                            border: `1px solid ${theme.palette.divider}`,
                            textAlign: 'left', 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'flex-start',
                            transition: 'all 0.3s ease', 
                            background: theme.palette.background.paper,
                            position: 'relative',
                            overflow: 'hidden',
                            '&:before': {
                                content: '""',
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: 3,
                                background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                                opacity: 0,
                                transition: 'opacity 0.3s ease'
                            },
                            '&:hover': { 
                                borderColor: alpha(theme.palette.primary.main, 0.3), 
                                transform: 'translateX(4px)', 
                                boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.15)}`,
                                '&:before': {
                                    opacity: 1
                                }
                            }
                        }}
                    >
                        {/* Индикатор номера */}
                        <Box sx={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            background: alpha(theme.palette.primary.main, 0.1),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            color: theme.palette.primary.main
                        }}>
                            {index + 1}
                        </Box>
                        
                        {/* Заголовок с иконкой */}
                        <Typography 
                            variant="h6" 
                            fontWeight="bold" 
                            gutterBottom 
                            sx={{
                                fontSize: '1.1rem',
                                pr: 4,
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: 1.5,
                                width: '100%'
                            }}
                        >
                            <Box sx={{
                                width: 6,
                                height: 6,
                                borderRadius: '50%',
                                background: theme.palette.primary.main,
                                mt: 1,
                                flexShrink: 0
                            }} />
                            <Box sx={{ flex: 1 }}>
                                {post.title}
                            </Box>
                        </Typography>
                        
                        {/* Описание */}
                        <Typography 
                            variant="body2" 
                            color="text.secondary" 
                            sx={{ 
                                display: '-webkit-box', 
                                WebkitLineClamp: 2, 
                                WebkitBoxOrient: 'vertical', 
                                overflow: 'hidden', 
                                textOverflow: 'ellipsis',
                                lineHeight: 1.5
                            }}
                        >
                            {post.excerpt || "Нет дополнительного описания."}
                        </Typography>
                        
                        {/* Дата и индикатор чтения */}
                        <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 1.5,
                            mt: 1.5,
                            width: '100%'
                        }}>
                            <Typography variant="caption" color="text.secondary">
                                📅 {new Date().toLocaleDateString('ru-RU')}
                            </Typography>
                            <Box sx={{ 
                                px: 1, 
                                py: 0.25, 
                                borderRadius: 2,
                                background: alpha(theme.palette.success.main, 0.1),
                                border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`
                            }}>
                                <Typography variant="caption" color="success.main" fontWeight="medium">
                                    Новое
                                </Typography>
                            </Box>
                        </Box>
                    </ButtonBase>
                ))
            )}
        </Stack>
        
        {/* Кнопка "Все новости" */}
        <Button 
            component={Link} 
            to="/blog" 
            endIcon={<ArrowForward />} 
            sx={{
                mt: 3,
                px: 3,
                py: 1.5,
                borderRadius: 3,
                background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                color: 'white',
                fontWeight: 'bold',
                boxShadow: `0 4px 15px ${alpha(theme.palette.primary.main, 0.3)}`,
                '&:hover': {
                    boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                    transform: 'translateY(-1px)'
                },
                transition: 'all 0.2s ease'
            }}
        >
            Читать все новости
        </Button>
    </Grid>
            </Grid>
        </Paper>
    );
}

// Виджет с картой (ИЗМЕНЕНО: теперь всегда на всю ширину)
const MapWidget = () => {
  const theme = useTheme();
  const YANDEX_API_KEY = 'a4a84341-c01e-4b84-b43a-98bc29b99151';
  const targetAddress = 'г. Минск, ул. Притыцкого, д. 84'; 

    const [coordinates, setCoordinates] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    return (
      <Paper 
        elevation={0} 
        sx={{
          ...widgetPaperStyles(theme), 
          overflow: 'hidden',
          p: 3
        }}
      >
        <Typography 
          variant="h6" 
          fontWeight="bold" 
          gutterBottom
          sx={{ 
            display: 'flex', 
            alignItems: 'center',
            gap: 1
          }}
        >
          <span style={{ fontSize: '1.2em' }}>📍</span>
          Мы на карте
        </Typography>
        
        <Box sx={{
          height: 400,
          borderRadius: 3, 
          overflow: 'hidden', 
          mt: 2,
          position: 'relative', 
          border: `1px solid ${theme.palette.divider}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          '&:hover': {
            boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          },
          transition: 'all 0.2s ease'
        }}>
          <YMaps query={{ apikey: YANDEX_API_KEY }}>
            <MapLoader
              address={targetAddress}
              onLoad={(coords) => {
                setCoordinates(coords);
                setIsLoading(false);
              }}
            />
          </YMaps>
          
          {/* Минималистичный лоадер */}
          {isLoading && (
            <Box sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255,255,255,0.9)'
            }}>
              <CircularProgress size={32} />
            </Box>
          )}
          
          {/* Компактная панель информации */}
          {coordinates && (
            <Box sx={{
              position: 'absolute', 
              bottom: 12, 
              left: 12, 
              right: 12, 
              p: 2,
              background: 'rgba(255, 255, 255, 0.95)', 
              backdropFilter: 'blur(8px)',
              borderRadius: 2, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
              border: `1px solid ${theme.palette.divider}`,
              zIndex: 1000
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 1,
                  background: theme.palette.primary.main,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '0.9rem',
                  flexShrink: 0
                }}>
                  📍
                </Box>
                
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography 
                    variant="body2" 
                    fontWeight="medium" 
                    color="text.primary"
                    noWrap
                  >
                    {targetAddress}
                  </Typography>
                  <Typography 
                    variant="caption" 
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    Пн-Пт: 9:00-18:00 • Сб: 10:00-15:00
                  </Typography>
                </Box>
                
                <Button
                  variant="outlined"
                  size="small"
                  sx={{
                    minWidth: 'auto',
                    px: 1.5,
                    borderRadius: 2,
                    fontSize: '0.75rem',
                    flexShrink: 0
                  }}
                  onClick={() => {
                    const url = `https://yandex.ru/maps/?rtext=~${coordinates.join(',')}`;
                    window.open(url, '_blank');
                  }}
                >
                  Маршрут
                </Button>
              </Box>
            </Box>
          )}
        </Box>
        
        {/* Дополнительная информация под картой */}
        {coordinates && (
          <Box sx={{ 
            mt: 2, 
            p: 2, 
            background: theme.palette.background.default,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1
          }}>
            <Typography variant="caption" color="text.secondary">
              🅿️ Бесплатная парковка для гостей
            </Typography>
            <Typography variant="caption" color="text.secondary">
              🚇 Рядом с метро
            </Typography>
            <Typography variant="caption" color="text.secondary">
              ⭐ Легко найти
            </Typography>
          </Box>
        )}
      </Paper>
    );
        }

// --- ГЛАВНЫЙ КОМПОНЕНТ ---
export function HomePage() {
  const { user, loading: userLoading } = useAuth();
  const theme = useTheme();

  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [city, setCity] = useState('Минск');
  const [latestPosts, setLatestPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);

  // API ключи и URL
  const WEATHER_API_KEY = 'ae58267caa0845a9a1d204914253004'; 
  const WEATHER_API_URL = 'https://api.weatherapi.com/v1/current.json';

  useEffect(() => {
    const fetchWeather = async () => { setWeatherLoading(true); try { const response = await axios.get(WEATHER_API_URL, { params: { q: city, key: WEATHER_API_KEY, lang: 'ru' } }); setWeather(response.data); } catch (err) { console.error('Ошибка загрузки погоды:', err); setWeather(null); } finally { setWeatherLoading(false); } };
    fetchWeather();
  }, [city]);

  useEffect(() => {
    const fetchPosts = async () => { try { setPostsLoading(true); const response = await getAllPosts(); setLatestPosts(response.data.slice(0, 3)); } catch (error) { console.error("Не удалось загрузить новости:", error); } finally { setPostsLoading(false); } };
    fetchPosts();
  }, []);

  if (userLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress size={60} /></Box>;
  }

  return (
    <>
      <GlobalStyles styles={{ body: { overflowX: 'hidden' } }} />
      <Box sx={{
          width: '100vw', position: 'relative', left: '50%', right: '50%',
          marginLeft: '-50vw', marginRight: '-50vw',
          background: `linear-gradient(135deg, ${alpha(theme.palette.grey[50], 0.9)} 0%, ${alpha(theme.palette.primary.light, 0.1)} 100%)`,
          minHeight: '100vh', animation: `${fadeIn} 0.8s ease-out`
        }}
      >
        {/* HERO-БЛОК (ШАПКА) */}
        <Box sx={{ 
            pt: { xs: 10, md: 14 }, pb: { xs: 12, md: 18 }, textAlign: 'center', color: 'white',
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.8)} 0%, ${alpha(theme.palette.secondary.dark, 0.8)} 100%), url('https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1296&q=80') center center / cover`,
        }}>
          <Container maxWidth="md" sx={{ animation: `${slideInUp} 1s ease-out` }}>
              <Typography variant="h2" component="h1" fontWeight="bold" gutterBottom sx={{ fontSize: { xs: '2.8rem', md: '4rem' }, textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}>
                  Добро пожаловать, {user?.fullName || 'Гость'}!
              </Typography>
              <Typography variant="h5" sx={{ maxWidth: '700px', mx: 'auto', color: 'rgba(255,255,255,0.95)' }}>
                HomeHub — ваш надежный центр управления домом. Все услуги в одном месте для вашего комфорта и спокойствия.
              </Typography>
          </Container>
        </Box>
        
        {/* ОСНОВНОЙ КОНТЕЙНЕР СТРАНИЦЫ */}
        <Container maxWidth="xl" sx={{ mt: -4, position: 'relative', zIndex: 2, pb: 6 }}>
            {/* ИСПОЛЬЗУЕМ STACK ДЛЯ ПОСЛЕДОВАТЕЛЬНОГО РАСПОЛОЖЕНИЯ БЛОКОВ */}
            <Stack spacing={5}>
            
                {/* 1. Блок "Что такое HomeHub?" (теперь под шапкой) */}
                <AboutHomeHubWidget />

                {/* 2. Блок быстрых действий (растянут на всю ширину) */}
                <Box sx={{ 
                    position: 'relative',
                    mb: 6 
                }}>
                    {/* Декоративный фон для всего блока */}
                    <Box sx={{
                        position: 'absolute',
                        top: -50,
                        left: 0,
                        right: 0,
                        height: 200,
                        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.03)} 0%, transparent 100%)`,
                        zIndex: 0
                    }} />
                    
                    <Box sx={{ position: 'relative', zIndex: 1 }}>
                        {/* Заголовок блока */}
                        <Box sx={{ 
                            textAlign: 'center', 
                            mb: 6,
                            position: 'relative'
                        }}>
                            <Typography 
                                variant="h4" 
                                fontWeight="bold" 
                                sx={{
                                    background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                                    backgroundClip: 'text',
                                    WebkitBackgroundClip: 'text',
                                    color: 'transparent',
                                    display: 'inline-block',
                                    mb: 2
                                }}
                            >
                                Быстрые действия
                            </Typography>
                            <Typography 
                                variant="h6" 
                                color="text.secondary"
                                sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center',
                                    gap: 2
                                }}
                            >
                                <Box sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    background: theme.palette.primary.main,
                                    animation: 'pulse 2s infinite'
                                }} />
                                Выберите нужный раздел для быстрого перехода
                                <Box sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    background: theme.palette.primary.main,
                                    animation: 'pulse 2s infinite'
                                }} />
                            </Typography>
                        </Box>

                        {/* Сетка карточек */}
                        <Grid container spacing={3} justifyContent="center">
                            <QuickActionCard 
                                title="Передать показания" 
                                subtitle="Счетчики воды и света" 
                                icon={<SpeedIcon />} 
                                linkTo="/meter-readings" 
                                color={theme.palette.primary.main} 
                            />
                            <QuickActionCard 
                                title="Оплатить счета" 
                                subtitle="Коммунальные услуги" 
                                icon={<ReceiptIcon />} 
                                linkTo="/invoices" 
                                color={theme.palette.error.main} 
                            />
                            <QuickActionCard 
                                title="Создать заявку" 
                                subtitle="Ремонт и обслуживание" 
                                icon={<BuildIcon />} 
                                linkTo="/requests/new" 
                                color={theme.palette.warning.main} 
                            />
                            <QuickActionCard 
                                title="Читать новости" 
                                subtitle="Важные объявления" 
                                icon={<ArticleIcon />} 
                                linkTo="/blog" 
                                color={theme.palette.info.main} 
                            />
                        </Grid>

                        {/* Подпись под карточками */}
                        <Box sx={{ 
                            textAlign: 'center', 
                            mt: 4,
                            p: 3,
                            borderRadius: 3,
                            background: alpha(theme.palette.primary.main, 0.03),
                            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
                        }}>
                            <Typography variant="body2" color="text.secondary">
                                ⚡ <strong>Мгновенный доступ</strong> - все важные действия в одном месте
                            </Typography>
                        </Box>
                    </Box>
                </Box>
                
                <PromoBannerWidget />
                <ActionSummaryWidget />
                <StatisticsWidget />

                {/* 4. Виджет погоды (на всю ширину) */}
                <WeatherWidget city={city} onCityChange={setCity} weather={weather} loading={weatherLoading} />
                
                {/* 4. Виджет контактов и новостей (на всю ширину, внутри 50/50) */}
                <ContactsAndNewsWidget posts={latestPosts} loading={postsLoading} />
                
                {/* 5. Виджет карты (на всю ширину, под контактами) */}
                <MapWidget />

            </Stack>
        </Container>
      </Box>
    </>
  );
}