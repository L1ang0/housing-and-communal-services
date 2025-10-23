import React from 'react';
import { Box, Container, Typography, IconButton, Divider, Link as MuiLink, Grid, useTheme, useMediaQuery } from '@mui/material';
import { Link } from 'react-router-dom';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import CottageIcon from '@mui/icons-material/Cottage';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const theme = useTheme();
  const isLg = useMediaQuery(theme.breakpoints.up('lg')); // 1280px и выше
  const isMd = useMediaQuery(theme.breakpoints.between('md', 'lg')); // 960px - 1279px
  const isSm = useMediaQuery(theme.breakpoints.down('md')); // до 959px

  return (
    <Box
      component="footer"
      sx={{
        py: 4,
        px: 2,
        mt: 'auto',
        background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 50%, #90caf9 100%)',
        color: '#1565c0',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #42a5f5, transparent)',
        }
      }}
    >
      <Container maxWidth="lg">
        {/* Для больших экранов (lg и выше) - текущая структура */}
        {isLg ? (
          <Grid container spacing={4} sx={{ mb: 2, alignItems: 'flex-start' }}>
            {/* Колонка 1: Лого и контакты */}
            <Grid item xs={12} md={3}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 2, 
                mb: 3,
                animation: 'float 4s ease-in-out infinite',
                '@keyframes float': {
                  '0%': { transform: 'translateY(0px)' },
                  '50%': { transform: 'translateY(-8px)' },
                  '100%': { transform: 'translateY(0px)' },
                }
              }}>
                <Box sx={{
                  width: 50,
                  height: 50,
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 15px rgba(33, 150, 243, 0.3)',
                }}>
                  <CottageIcon sx={{
                    fontSize: 30,
                    color: '#1976d2',
                  }} />
                </Box>
                <Typography variant="h5" sx={{ color: '#1565c0', fontWeight: 'bold' }}>
                  HomeHub
                </Typography>
              </Box>
              
              {/* Контактная информация */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneIcon sx={{ fontSize: 18, color: '#1976d2' }} />
                  <Typography variant="body2" sx={{ color: '#1976d2' }}>+375 (44) 713-94-88</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <EmailIcon sx={{ fontSize: 18, color: '#1976d2' }} />
                  <Typography variant="body2" sx={{ color: '#1976d2' }}>51ufumiz@gmail.com</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationOnIcon sx={{ fontSize: 18, color: '#1976d2' }} />
                  <Typography variant="body2" sx={{ color: '#1976d2' }}>Минск, ул. Притыцкого, 84</Typography>
                </Box>
              </Box>
            </Grid>

            {/* Колонка 2: Навигация по центру в два ряда */}
            <Grid item xs={12} md={6}>
              <Typography variant="h6" sx={{ 
                color: '#1565c0', 
                fontWeight: 'bold', 
                mb: 3,
                textAlign: 'center'
              }}>
                Навигация
              </Typography>
              
              {/* Первый ряд - 3 ссылки */}
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'center',
                gap: 3,
                mb: 2
              }}>
                {[
                  { name: 'О компании', path: '/about' },
                  { name: 'Услуги', path: '/services' },
                  { name: 'Контакты', path: '/contacts' },
                ].map((item) => (
                  <MuiLink 
                    key={item.path}
                    component={Link} 
                    to={item.path} 
                    underline="none"
                    sx={{ 
                      color: '#1976d2',
                      fontWeight: 600,
                      padding: '10px 20px',
                      borderRadius: '25px',
                      backgroundColor: 'rgba(255, 255, 255, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.6)',
                      transition: 'all 0.3s ease',
                      minWidth: '140px',
                      textAlign: 'center',
                      display: 'block',
                      '&:hover': {
                        color: '#0d47a1',
                        backgroundColor: 'rgba(255, 255, 255, 0.8)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
                      }
                    }}
                  >
                    {item.name}
                  </MuiLink>
                ))}
              </Box>

              {/* Второй ряд - 2 ссылки, расположенные между ссылками первого ряда */}
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'center',
                gap: 3,
                position: 'relative'
              }}>
                {/* Пространство для выравнивания */}
                <Box sx={{ width: '140px' }}></Box>
                
                {[
                  { name: 'Блог', path: '/blog' },
                  { name: 'FAQ и вопросы', path: '/faq' },
                ].map((item) => (
                  <MuiLink 
                    key={item.path}
                    component={Link} 
                    to={item.path} 
                    underline="none"
                    sx={{ 
                      color: '#1976d2',
                      fontWeight: 600,
                      padding: '10px 20px',
                      borderRadius: '25px',
                      backgroundColor: 'rgba(255, 255, 255, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.6)',
                      transition: 'all 0.3s ease',
                      minWidth: '140px',
                      textAlign: 'center',
                      display: 'block',
                      '&:hover': {
                        color: '#0d47a1',
                        backgroundColor: 'rgba(255, 255, 255, 0.8)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
                      }
                    }}
                  >
                    {item.name}
                  </MuiLink>
                ))}
                
                <Box sx={{ width: '140px' }}></Box>
              </Box>
            </Grid>

            {/* Колонка 3: Соцсети справа от навигации */}
            <Grid item xs={12} md={3}>
              <Typography variant="h6" sx={{ 
                color: '#1565c0', 
                fontWeight: 'bold', 
                mb: 3,
                textAlign: 'right'
              }}>
                Мы в соцсетях
              </Typography>
              
              <Box sx={{ 
                display: 'flex', 
                gap: 1.5, 
                justifyContent: 'flex-end',
                flexWrap: 'wrap',
                mb: 3
              }}>
                {[
                  { icon: <FacebookIcon />, href: 'https://facebook.com', color: '#1877f2', name: 'Facebook' },
                  { icon: <InstagramIcon />, href: 'https://instagram.com', color: '#e4405f', name: 'Instagram' },
                  { icon: <TwitterIcon />, href: 'https://twitter.com', color: '#1da1f2', name: 'Twitter' },
                  { icon: <LinkedInIcon />, href: 'https://linkedin.com', color: '#0a66c2', name: 'LinkedIn' },
                ].map((social) => (
                  <IconButton 
                    key={social.name}
                    href={social.href} 
                    target="_blank" 
                    sx={{
                      color: '#1976d2',
                      backgroundColor: 'rgba(255, 255, 255, 0.6)',
                      border: '1px solid rgba(255, 255, 255, 0.8)',
                      width: 44,
                      height: 44,
                      '&:hover': { 
                        color: 'white', 
                        backgroundColor: social.color,
                        transform: 'translateY(-3px) rotate(5deg)',
                        boxShadow: `0 6px 20px ${social.color}80`,
                      },
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    {social.icon}
                  </IconButton>
                ))}
              </Box>

              {/* Кнопка подписки справа */}
              <Box sx={{ textAlign: 'right' }}>
                <MuiLink 
                  href="#subscribe"
                  underline="none"
                  sx={{
                    px: 3,
                    py: 2,
                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                    color: '#1976d2',
                    borderRadius: '25px',
                    fontWeight: 600,
                    border: '1px solid rgba(255, 255, 255, 0.9)',
                    display: 'inline-block',
                    '&:hover': {
                      backgroundColor: 'white',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 20px rgba(33, 150, 243, 0.3)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  Подписаться
                </MuiLink>
              </Box>
            </Grid>
          </Grid>
        ) : (
          /* Для средних и маленьких экранов - новая структура */
          <Box sx={{ mb: 2 }}>
            {/* Первая строка: HomeHub с контактами и соцсети */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'flex-start',
              mb: 3,
              flexDirection: isMd ? 'row' : 'column',
              gap: isMd ? 0 : 3
            }}>
              {/* Логотип, название и контакты */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 2,
                  animation: 'float 4s ease-in-out infinite',
                  '@keyframes float': {
                    '0%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-8px)' },
                    '100%': { transform: 'translateY(0px)' },
                  }
                }}>
                  <Box sx={{
                    width: 50,
                    height: 50,
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 15px rgba(33, 150, 243, 0.3)',
                  }}>
                    <CottageIcon sx={{
                      fontSize: 30,
                      color: '#1976d2',
                    }} />
                  </Box>
                  <Typography variant="h5" sx={{ color: '#1565c0', fontWeight: 'bold' }}>
                    HomeHub
                  </Typography>
                </Box>
                
                {/* Контактная информация - всегда с HomeHub */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PhoneIcon sx={{ fontSize: 16, color: '#1976d2' }} />
                    <Typography variant="body2" sx={{ color: '#1976d2' }}>+375 (44) 713-94-88</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EmailIcon sx={{ fontSize: 16, color: '#1976d2' }} />
                    <Typography variant="body2" sx={{ color: '#1976d2' }}>51ufumiz@gmail.com</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationOnIcon sx={{ fontSize: 16, color: '#1976d2' }} />
                    <Typography variant="body2" sx={{ color: '#1976d2' }}>Минск, ул. Притыцкого, 84</Typography>
                  </Box>
                </Box>
              </Box>

              {/* Соцсети и подписка */}
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: isMd ? 'flex-end' : 'flex-start',
                gap: 2
              }}>
                <Typography variant="h6" sx={{ 
                  color: '#1565c0', 
                  fontWeight: 'bold',
                  textAlign: isMd ? 'right' : 'left'
                }}>
                  Мы в соцсетях
                </Typography>
                
                <Box sx={{ 
                  display: 'flex', 
                  gap: 1.5,
                  justifyContent: isMd ? 'flex-end' : 'flex-start',
                  flexWrap: 'wrap'
                }}>
                  {[
                    { icon: <FacebookIcon />, href: 'https://facebook.com', color: '#1877f2', name: 'Facebook' },
                    { icon: <InstagramIcon />, href: 'https://instagram.com', color: '#e4405f', name: 'Instagram' },
                    { icon: <TwitterIcon />, href: 'https://twitter.com', color: '#1da1f2', name: 'Twitter' },
                    { icon: <LinkedInIcon />, href: 'https://linkedin.com', color: '#0a66c2', name: 'LinkedIn' },
                  ].map((social) => (
                    <IconButton 
                      key={social.name}
                      href={social.href} 
                      target="_blank" 
                      sx={{
                        color: '#1976d2',
                        backgroundColor: 'rgba(255, 255, 255, 0.6)',
                        border: '1px solid rgba(255, 255, 255, 0.8)',
                        width: 44,
                        height: 44,
                        '&:hover': { 
                          color: 'white', 
                          backgroundColor: social.color,
                          transform: 'translateY(-3px) rotate(5deg)',
                          boxShadow: `0 6px 20px ${social.color}80`,
                        },
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      {social.icon}
                    </IconButton>
                  ))}
                </Box>

                {/* Кнопка подписки */}
                <MuiLink 
                  href="#subscribe"
                  underline="none"
                  sx={{
                    px: 3,
                    py: 2,
                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                    color: '#1976d2',
                    borderRadius: '25px',
                    fontWeight: 600,
                    border: '1px solid rgba(255, 255, 255, 0.9)',
                    display: 'inline-block',
                    '&:hover': {
                      backgroundColor: 'white',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 20px rgba(33, 150, 243, 0.3)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  Подписаться
                </MuiLink>
              </Box>
            </Box>

            {/* Вторая строка: Навигация */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ 
                color: '#1565c0', 
                fontWeight: 'bold', 
                mb: 3,
                textAlign: 'center'
              }}>
                Навигация
              </Typography>
              
              {/* Навигационные ссылки в столбец для телефона, в две колонки для планшета */}
              <Box sx={{ 
                display: 'grid',
                gridTemplateColumns: isSm ? '1fr' : 'repeat(2, 1fr)',
                gap: 2,
                maxWidth: isSm ? '400px' : 'none',
                margin: '0 auto'
              }}>
                {[
                  { name: 'О компании', path: '/about' },
                  { name: 'Услуги', path: '/services' },
                  { name: 'Контакты', path: '/contacts' },
                  { name: 'Блог', path: '/blog' },
                  { name: 'FAQ и вопросы', path: '/faq' },
                ].map((item) => (
                  <MuiLink 
                    key={item.path}
                    component={Link} 
                    to={item.path} 
                    underline="none"
                    sx={{ 
                      color: '#1976d2',
                      fontWeight: 600,
                      padding: '10px 20px',
                      borderRadius: '25px',
                      backgroundColor: 'rgba(255, 255, 255, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.6)',
                      transition: 'all 0.3s ease',
                      textAlign: 'center',
                      display: 'block',
                      '&:hover': {
                        color: '#0d47a1',
                        backgroundColor: 'rgba(255, 255, 255, 0.8)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
                      }
                    }}
                  >
                    {item.name}
                  </MuiLink>
                ))}
              </Box>
            </Box>
          </Box>
        )}

        <Divider sx={{ my: 4, borderColor: 'rgba(33, 150, 243, 0.3)' }} />
        
        {/* Нижняя часть с копирайтом */}
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body1" sx={{ 
            color: '#1976d2', 
            fontWeight: 500,
            mb: 1.5,
            fontStyle: 'italic'
          }}>
            Создаем комфорт и уют в каждом доме. Ваш надежный партнер в управлении жильем.
          </Typography>
          
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            gap: 3,
            flexWrap: 'wrap'
          }}>
            <Typography variant="body2" sx={{ color: '#1976d2', fontWeight: 600 }}>
              © {currentYear} HomeHub. Все права защищены.
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 3 }}>
              <MuiLink 
                component={Link} 
                to="/privacy" 
                sx={{ 
                  color: '#1976d2', 
                  fontSize: '14px', 
                  fontWeight: 500,
                  '&:hover': { 
                    color: '#0d47a1',
                    textDecoration: 'underline'
                  } 
                }}
              >
                Конфиденциальность
              </MuiLink>
              <MuiLink 
                component={Link} 
                to="/terms" 
                sx={{ 
                  color: '#1976d2', 
                  fontSize: '14px', 
                  fontWeight: 500,
                  '&:hover': { 
                    color: '#0d47a1',
                    textDecoration: 'underline'
                  } 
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