import React from 'react';
import { Box, Container, Typography, IconButton, Divider, Link as MuiLink, Grid, useTheme, useMediaQuery, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import CottageIcon from '@mui/icons-material/Cottage';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { Link as RouterLink } from 'react-router-dom';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const theme = useTheme();
  const isLg = useMediaQuery(theme.breakpoints.up('lg')); // 1280px и выше
  const isMd = useMediaQuery(theme.breakpoints.between('md', 'lg')); // 960px - 1279px
  const isSm = useMediaQuery(theme.breakpoints.down('md')); // до 959px

  const topNavLinks = [
    { name: 'О компании', path: '/about' },
    { name: 'Услуги', path: '/services' },
    { name: 'Контакты', path: '/contacts' },
  ];
  const bottomNavLinks = [
    { name: 'Блог', path: '/blog' },
    { name: 'FAQ и вопросы', path: '/faq' },
  ];
  const allNavLinks = [...topNavLinks, ...bottomNavLinks];

  // Новый стиль для навигационных ссылок
  const navLinkStyle = {
    color: '#E3F2FD',
    fontWeight: 600,
    fontSize: '1.1rem',
    padding: '10px 20px',
    position: 'relative',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    transition: 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
    overflow: 'hidden',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: '-100%',
      width: '100%',
      height: '100%',
      background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
      transition: 'left 0.6s ease',
    },
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '0%',
      height: '3px',
      background: 'linear-gradient(90deg, #FFFFFF, #B3E5FC)',
      borderRadius: '2px',
      transition: 'width 0.4s ease-out',
    },
    '&:hover': {
      color: '#FFFFFF',
      background: 'rgba(255, 255, 255, 0.15)',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      transform: 'translateY(-4px) scale(1.05)',
      boxShadow: `
        0 8px 32px rgba(0, 0, 0, 0.2),
        0 0 0 1px rgba(255, 255, 255, 0.1),
        inset 0 0 20px rgba(255, 255, 255, 0.1)
      `,
      textShadow: '0 0 15px rgba(255, 255, 255, 0.8)',
    },
    '&:hover::before': {
      left: '100%',
    },
    '&:hover::after': {
      width: '80%',
    },
  };

  // Стиль для заголовка навигации
  const navTitleStyle = {
    color: '#FFFFFF',
    fontWeight: 'bold',
    mb: 1,
    textAlign: 'center',
    position: 'relative',
    paddingBottom: '12px',
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '60px',
      height: '3px',
      background: 'linear-gradient(90deg, transparent, #FFFFFF, transparent)',
      borderRadius: '2px',
    }
  };

  return (
    <Box
      component="footer"
      sx={{
        py: 4,
        px: 2,
        mt: 'auto',
        background: 'linear-gradient(135deg, #29B6F6 0%, #1E88E5 100%)',
        color: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent)',
        }
      }}
    >
      <Container maxWidth="lg">
        {isLg ? (
          <Grid container sx={{ mb: 2, alignItems: 'flex-start', justifyContent: 'space-between' }}>
            {/* Колонка 1: Лого и контакты */}
            <Grid item>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, animation: 'float 4s ease-in-out infinite', '@keyframes float': { '0%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-8px)' }, '100%': { transform: 'translateY(0px)' } } }}>
                <Box sx={{ width: 50, height: 50, backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)' }}><CottageIcon sx={{ fontSize: 30, color: '#1976D2' }} /></Box>
                <Typography variant="h5" sx={{ color: '#FFFFFF', fontWeight: 'bold', textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>HomeHub</Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}><PhoneIcon sx={{ fontSize: 21, color: '#FFFFFF' }} /><Typography variant="body2" sx={{ color: '#E3F2FD', fontWeight: '500', fontSize: '16px' }}>+375 (44) 713-94-88</Typography></Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}><EmailIcon sx={{ fontSize: 21, color: '#FFFFFF' }} /><Typography variant="body2" sx={{ color: '#E3F2FD', fontSize: '16px' }}>51ufumiz@gmail.com</Typography></Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}><LocationOnIcon sx={{ fontSize: 21, color: '#FFFFFF' }} /><Typography variant="body2" sx={{ color: '#E3F2FD', fontSize: '15px' }}>Минск, ул. Притыцкого, 84</Typography></Box>
              </Box>
            </Grid>

            {/* КОЛОНКА 2: НАВИГАЦИЯ С УЛУЧШЕННЫМ ДИЗАЙНОМ */}
<Grid item>
  <Typography variant="h6" sx={navTitleStyle}>Навигация</Typography>
  
  {/* Контейнер для позиционирования */}
  <Box sx={{ 
    position: 'relative', 
    minHeight: '140px',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '20px',
    padding: '16px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    boxShadow: 'inset 0 0 20px rgba(255, 255, 255, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: '16px'
  }}>
    {/* Верхний ряд */}
    <Box sx={{ 
      display: 'flex', 
      justifyContent: 'center', 
      gap: 2,
      width: '100%'
    }}>
      {topNavLinks.map((item) => (
        <MuiLink 
          key={item.path} 
          component={Link} 
          to={item.path} 
          underline="none" 
          sx={{
            ...navLinkStyle,
            flex: '1',
            minWidth: '160px',
            maxWidth: '140px',
            height: '50px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center'
          }}
        >
          {item.name}
        </MuiLink>
      ))}
    </Box>
    
        {/* Нижний ряд */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'center',
          gap: 2,
          width: '100%',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '-8px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '70%',
            height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
          }
        }}>
          {bottomNavLinks.map((item) => (
            <MuiLink 
              key={item.path} 
              component={Link} 
              to={item.path} 
              underline="none" 
              sx={{
                ...navLinkStyle,
                flex: '1',
                minWidth: '160px',
                maxWidth: '190px',
                height: '50px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center'
              }}
            >
              {item.name}
            </MuiLink>
          ))}
        </Box>
      </Box>
    </Grid>

            {/* Колонка 3: Соцсети и подписка */}
            <Grid item>
              <Typography variant="h6" sx={navTitleStyle}>Мы в соцсетях</Typography>
              <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap', mb: 3 }}>
                {[{ icon: <FacebookIcon />, href: 'https://facebook.com', color: '#1877f2', name: 'Facebook' }, { icon: <InstagramIcon />, href: 'https://instagram.com', color: '#e4405f', name: 'Instagram' }, { icon: <TwitterIcon />, href: 'https://twitter.com', color: '#1da1f2', name: 'Twitter' }, { icon: <LinkedInIcon />, href: 'https://linkedin.com', color: '#0a66c2', name: 'LinkedIn' }].map((social) => (
                  <IconButton 
                    key={social.name} 
                    href={social.href} 
                    target="_blank" 
                    sx={{ 
                      color: '#FFFFFF', 
                      backgroundColor: 'rgba(255, 255, 255, 0.1)', 
                      border: '1px solid rgba(255, 255, 255, 0.3)', 
                      width: 48, 
                      height: 48,
                      mt: 2, 
                      backdropFilter: 'blur(10px)',
                      '&:hover': { 
                        color: 'white', 
                        backgroundColor: social.color, 
                        transform: 'translateY(-4px) scale(1.1)', 
                        boxShadow: `0 8px 25px ${social.color}80`,
                        border: '1px solid rgba(255, 255, 255, 0.5)'
                      }, 
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' 
                    }}
                  >
                    {social.icon}
                  </IconButton>
                ))}
              </Box>
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                <Button 
                  component={RouterLink} 
                  to="/blog#subscribe-form" 
                  variant="contained" 
                  sx={{ 
                    px: 4, 
                    py: 1.5, 
                    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                    color: '#1565C0', 
                    borderRadius: '25px', 
                    fontWeight: 'bold', 
                    textTransform: 'none', 
                    fontSize: '1rem',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                    '&:hover': { 
                      backgroundColor: '#FFFFFF', 
                      transform: 'translateY(-3px)', 
                      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.25)',
                    }, 
                    transition: 'all 0.3s ease' 
                  }}
                >
                  Подписаться
                </Button>
              </Box>
            </Grid>
          </Grid>
        ) : (
          /* Код для средних и маленьких экранов */
          <Box sx={{ mb: 2 }}>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'flex-start', 
              mb: 3, 
              flexDirection: isMd ? 'row' : 'column', 
              gap: isMd ? 0 : 3 
            }}>
              {/* Левая колонка: Лого и контакты */}
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: 2,
                flex: isMd ? 1 : 'auto'
              }}>
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 2, 
                  animation: 'float 4s ease-in-out infinite', 
                  '@keyframes float': { 
                    '0%': { transform: 'translateY(0px)' }, 
                    '50%': { transform: 'translateY(-8px)' }, 
                    '100%': { transform: 'translateY(0px)' } 
                  } 
                }}>
                  <Box sx={{ 
                    width: 50, 
                    height: 50, 
                    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                    borderRadius: '12px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)' 
                  }}>
                    <CottageIcon sx={{ fontSize: 30, color: '#1976D2' }} />
                  </Box>
                  <Typography variant="h5" sx={{ color: '#FFFFFF', fontWeight: 'bold' }}>HomeHub</Typography>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PhoneIcon sx={{ fontSize: 16, color: '#FFFFFF' }} />
                    <Typography variant="body2" sx={{ color: '#E3F2FD' }}>+375 (44) 713-94-88</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EmailIcon sx={{ fontSize: 16, color: '#FFFFFF' }} />
                    <Typography variant="body2" sx={{ color: '#E3F2FD' }}>51ufumiz@gmail.com</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationOnIcon sx={{ fontSize: 16, color: '#FFFFFF' }} />
                    <Typography variant="body2" sx={{ color: '#E3F2FD' }}>Минск, ул. Притыцкого, 84</Typography>
                  </Box>
                </Box>
              </Box>
        
              {/* Центральная колонка: Навигация для ноутбуков */}
              {isMd && (
                <Box sx={{ 
                  flex: 1, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  mx: 3
                }}>
                  <Typography variant="h6" sx={navTitleStyle}>Навигация</Typography>
                  <Box sx={{ 
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderRadius: '16px',
                    padding: '16px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(10px)',
                    boxShadow: 'inset 0 0 20px rgba(255, 255, 255, 0.05)',
                    width: '100%',
                    maxWidth: '400px'
                  }}>
                    {/* Верхний ряд */}
                    <Box sx={{ 
                      display: 'flex', 
                      justifyContent: 'center', 
                      gap: 2,
                      mb: 2
                    }}>
                      {topNavLinks.map((item) => (
                        <MuiLink 
                          key={item.path} 
                          component={Link} 
                          to={item.path} 
                          underline="none" 
                          sx={{
                            ...navLinkStyle,
                            flex: 1,
                            minWidth: '120px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            fontSize: '0.9rem',
                            padding: '8px 12px'
                          }}
                        >
                          {item.name}
                        </MuiLink>
                      ))}
                    </Box>
                    
                    {/* Разделительная линия */}
                    <Box sx={{
                      width: '100%',
                      height: '1px',
                      background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                      my: 1
                    }} />
                    
                    {/* Нижний ряд */}
                    <Box sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      gap: 2,
                      mt: 2
                    }}>
                      {bottomNavLinks.map((item) => (
                        <MuiLink 
                          key={item.path} 
                          component={Link} 
                          to={item.path} 
                          underline="none" 
                          sx={{
                            ...navLinkStyle,
                            flex: 1,
                            minWidth: '120px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            fontSize: '0.9rem',
                            padding: '8px 12px'
                          }}
                        >
                          {item.name}
                        </MuiLink>
                      ))}
                    </Box>
                  </Box>
                </Box>
              )}
        
              {/* Правая колонка: Соцсети и подписка */}
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: isMd ? 'flex-end' : 'flex-start', 
                gap: 2,
                flex: isMd ? 1 : 'auto'
              }}>
                <Typography variant="h6" sx={navTitleStyle}>Мы в соцсетях</Typography>
                <Box sx={{ 
                  display: 'flex', 
                  gap: 1.5, 
                  justifyContent: isMd ? 'flex-end' : 'flex-start', 
                  flexWrap: 'wrap' 
                }}>
                  {[{ icon: <FacebookIcon />, href: 'https://facebook.com', color: '#1877f2', name: 'Facebook' }, { icon: <InstagramIcon />, href: 'https://instagram.com', color: '#e4405f', name: 'Instagram' }, { icon: <TwitterIcon />, href: 'https://twitter.com', color: '#1da1f2', name: 'Twitter' }, { icon: <LinkedInIcon />, href: 'https://linkedin.com', color: '#0a66c2', name: 'LinkedIn' }].map((social) => (
                    <IconButton 
                      key={social.name} 
                      href={social.href} 
                      target="_blank" 
                      sx={{ 
                        color: '#FFFFFF', 
                        backgroundColor: 'rgba(255, 255, 255, 0.1)', 
                        border: '1px solid rgba(255, 255, 255, 0.3)', 
                        width: 44, 
                        height: 44, 
                        '&:hover': { 
                          color: 'white', 
                          backgroundColor: social.color, 
                          transform: 'translateY(-3px) scale(1.1)', 
                          boxShadow: `0 6px 20px ${social.color}80` 
                        }, 
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' 
                      }}
                    >
                      {social.icon}
                    </IconButton>
                  ))}
                </Box>
                <Button 
                  component={RouterLink} 
                  to="/blog#subscribe-form" 
                  variant="contained" 
                  sx={{ 
                    px: 3, 
                    py: 1.5, 
                    backgroundColor: '#FFFFFF', 
                    color: '#1565C0', 
                    borderRadius: '25px', 
                    fontWeight: 'bold', 
                    textTransform: 'none', 
                    fontSize: '1rem',
                    alignSelf: 'center',
                    '&:hover': { 
                      backgroundColor: '#F0F0F0', 
                      transform: 'translateY(-2px)', 
                      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.2)' 
                    }, 
                    transition: 'all 0.3s ease' 
                  }}
                >
                  Подписаться
                </Button>
              </Box>
            </Box>
        
            {/* Навигация для мобильных устройств (показывается только на маленьких экранах) */}
            {!isMd && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={navTitleStyle}>Навигация</Typography>
                <Box sx={{ 
                  display: 'grid', 
                  gridTemplateColumns: isSm ? '1fr' : 'repeat(2, 1fr)', 
                  gap: 2, 
                  maxWidth: isSm ? '400px' : 'none', 
                  margin: '0 auto',
                  background: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: '16px',
                  padding: '20px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)'
                }}>
                  {allNavLinks.map((item) => (
                    <MuiLink 
                      key={item.path} 
                      component={Link} 
                      to={item.path} 
                      underline="none" 
                      sx={navLinkStyle}
                    >
                      {item.name}
                    </MuiLink>
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        )}
        <Divider sx={{ my: 4, borderColor: 'rgba(255, 255, 255, 0.3)' }} />
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body1" sx={{ color: '#E3F2FD', fontWeight: 400, mb: 1.5, fontStyle: 'italic' }}>
            Создаем комфорт и уют в каждом доме. Ваш надежный партнер в управлении жильем.
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
            <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 500 }}>
              © {currentYear} HomeHub. Все права защищены.
            </Typography>
            <Box sx={{ display: 'flex', gap: 3 }}>
              <MuiLink 
                component={Link} 
                to="/privacy" 
                sx={{ 
                  color: '#E3F2FD', 
                  fontSize: '14px', 
                  fontWeight: 500, 
                  '&:hover': { color: '#FFFFFF', textDecoration: 'underline' } 
                }}
              >
                Конфиденциальность
              </MuiLink>
              <MuiLink 
                component={Link} 
                to="/terms" 
                sx={{ 
                  color: '#E3F2FD', 
                  fontSize: '14px', 
                  fontWeight: 500, 
                  '&:hover': { color: '#FFFFFF', textDecoration: 'underline' } 
                }}
              >
                Условия использования
              </MuiLink>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}