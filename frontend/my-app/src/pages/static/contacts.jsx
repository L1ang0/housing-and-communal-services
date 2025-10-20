import React from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Card, 
  CardContent,
  Button,
  useTheme,
  useMediaQuery,
  Container 
} from '@mui/material';
import {
  LocationOn as LocationOnIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Schedule as ScheduleIcon,
  ContactMail as ContactMailIcon,
  SupportAgent as SupportAgentIcon,
  Business as BusinessIcon,
  Map as MapIcon,
  Call as CallIcon,
  Mail as MailIcon
} from '@mui/icons-material';

export function ContactsPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const contactMethods = [
    {
      icon: <LocationOnIcon />,
      title: "Адрес офиса",
      text: "г. Минск, ул. Притыцкого, д. 84, офис 204",
      description: "Приходите к нам в офис для личной консультации по вопросам ЖКХ",
      action: () => {
        const address = "г. Минск, ул. Притыцкого, д. 84, офис 204";
        const mapsUrl = `https://yandex.ru/maps/?text=${encodeURIComponent(address)}`;
        window.open(mapsUrl, '_blank');
      },
      buttonText: "Открыть на карте",
      buttonIcon: <MapIcon />,
      color: "#1976d2"
    },
    {
      icon: <PhoneIcon />,
      title: "Телефон",
      text: "+375 (44) 713-94-88",
      description: "Звоните в рабочее время для оперативной связи и консультаций",
      action: () => {
        window.location.href = 'tel:+375447139488';
      },
      buttonText: "Позвонить",
      buttonIcon: <CallIcon />,
      color: "#2e7d32"
    },
    {
      icon: <EmailIcon />,
      title: "Email",
      text: "51ufumiz@gmail.com",
      description: "Пишите нам на почту в любое время, ответим в течение дня",
      action: () => {
        const subject = "Вопрос от клиента HomeHub";
        const body = "Здравствуйте! У меня вопрос относительно ваших услуг:";
        window.location.href = `mailto:51ufumiz@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      },
      buttonText: "Написать письмо",
      buttonIcon: <MailIcon />,
      color: "#ed6c02"
    },
    {
      icon: <ScheduleIcon />,
      title: "Часы работы",
      text: "Пн-Пт: 8:15 - 17:00",
      description: "Суббота и воскресенье: выходные дни",
      action: null,
      buttonText: "Запланировать визит",
      color: "#9c27b0"
    }
  ];

  const teamMembers = [
    {
      name: "Александр Иванов",
      position: "Менеджер по работе с клиентами",
      phone: "+375 (44) 713-94-88",
      email: "alex@homehub.by",
      specialization: "Консультации по услугам ЖКХ"
    },
    {
      name: "Мария Петрова",
      position: "Технический специалист",
      phone: "+375 (44) 713-94-89",
      email: "maria@homehub.by",
      specialization: "Технические вопросы и аварийные ситуации"
    },
    {
      name: "Дмитрий Сидоров",
      position: "Специалист поддержки",
      phone: "+375 (44) 713-94-90",
      email: "dmitry@homehub.by",
      specialization: "Общие вопросы клиентов и документация"
    }
  ];

  return (
    <Box
      sx={{
        // Растягиваем фон на всю ширину, игнорируя родительский Container

        width: '100vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        // Стили фона и анимации остаются вашими
        background: `
          linear-gradient(135deg, #667eea 0%, #764ba2 100%),
          radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.2) 0%, transparent 50%),
          radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.3) 0%, transparent 50%)
        `,
        backgroundBlendMode: 'overlay, overlay, overlay, normal',
        py: { xs: 4, md: 8 },
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg width=\"100\" height=\"100\" viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cpath d=\"M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z\" fill=\"%23ffffff\" fill-opacity=\"0.05\" fill-rule=\"evenodd\"/%3E%3C/svg%3E")',
          animation: 'float 20s ease-in-out infinite',
          '@keyframes float': {
            '0%, 100%': { transform: 'translateY(0px)' },
            '50%': { transform: 'translateY(-20px)' },
          }
        }
      }}
    >
      <Container maxWidth="lg"> {/* Внутренний контейнер для центрирования контента */}
        {/* Заголовок */}
        <Box 
          textAlign="center" 
          mb={8}
          sx={{
            animation: 'fadeInUp 0.8s ease-out',
            '@keyframes fadeInUp': {
              '0%': { opacity: 0, transform: 'translateY(30px)' },
              '100%': { opacity: 1, transform: 'translateY(0)' },
            }
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              borderRadius: '50%',
              p: 3,
              mb: 3,
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <ContactMailIcon sx={{ fontSize: 60, color: '#667eea' }} />
          </Box>
          <Typography 
            variant={isMobile ? "h3" : "h2"} 
            component="h1" 
            sx={{ 
              color: 'white',
              fontWeight: 'bold',
              textShadow: '0 4px 12px rgba(0,0,0,0.3)',
              mb: 2,
            }}
          >
            Свяжитесь с нами
          </Typography>
          <Typography 
            variant="h5" 
            sx={{ 
              color: 'rgba(255, 255, 255, 0.9)',
              fontStyle: 'italic',
              maxWidth: '600px',
              margin: '0 auto',
              px: 2
            }}
          >
            Мы всегда готовы помочь с вопросами ЖКХ и управления жильем
          </Typography>
        </Box>

        {/* Основные контакты */}
        <Grid container spacing={4} mb={8} justifyContent="center">
          {contactMethods.map((method, index) => (
            <Grid item xs={12} sm={6} lg={3} key={index} sx={{ display: 'flex' }}>
              <Card
                sx={{
                  height: '100%',
                  width: {
                    xs: '80vw',   // 90% ширины viewport на телефонах
                    sm: '80vw',   // 80% на планшетах
                    md: '300px',  // фиксированная на ноутбуках
                    lg: '350px'   // фиксированная на больших экранах
                  },
                  minHeight: {
                    xs: '180px',
                    sm: '200px',
                    md: '240px',
                    lg: '260px'
                  },
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.8)',
                  borderRadius: 4,
                  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  overflow: 'hidden',
                  '&:hover': {
                    transform: 'translateY(-12px)',
                    boxShadow: '0 30px 80px rgba(0, 0, 0, 0.15)',
                    '& .contact-icon': {
                      transform: 'scale(1.1) rotate(5deg)',
                    }
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: method.color,
                  }
                }}
              >
                <CardContent 
                  sx={{ 
                    p: 3, 
                    textAlign: 'center',
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <Box>
                    <Box
                      className="contact-icon"
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 80,
                        height: 80,
                        backgroundColor: `${method.color}15`,
                        borderRadius: '50%',
                        mb: 3,
                        transition: 'all 0.4s ease',
                        border: `2px solid ${method.color}30`,
                      }}
                    >
                      {React.cloneElement(method.icon, {
                        sx: { 
                          fontSize: 35, 
                          color: method.color,
                        }
                      })}
                    </Box>
                    
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        color: '#2d3748',
                        fontWeight: 'bold',
                        mb: 2,
                      }}
                    >
                      {method.title}
                    </Typography>
                    
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        color: '#4a5568',
                        fontWeight: '600',
                        mb: 1,
                        fontSize: '1.1rem',
                      }}
                    >
                      {method.text}
                    </Typography>
                    
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: '#718096',
                        lineHeight: 1.5,
                        mb: 3,
                        flexGrow: 1
                      }}
                    >
                      {method.description}
                    </Typography>
                  </Box>

                  {method.action && (
                    <Button
                      variant="contained"
                      onClick={method.action}
                      startIcon={method.buttonIcon}
                      sx={{
                        borderRadius: '25px',
                        px: 3,
                        py: 1.5,
                        fontWeight: '600',
                        textTransform: 'none',
                        fontSize: '0.9rem',
                        background: `linear-gradient(135deg, ${method.color}, ${method.color}dd)`,
                        boxShadow: `0 8px 25px ${method.color}40`,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: `0 12px 35px ${method.color}60`,
                        },
                      }}
                    >
                      {method.buttonText}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Команда поддержки */}
        <Box mb={8}>
          <Typography 
            variant="h3" 
            textAlign="center"
            sx={{ 
              color: 'white',
              fontWeight: 'bold',
              mb: 2,
              textShadow: '0 4px 12px rgba(0,0,0,0.3)',
            }}
          >
            Наша команда поддержки
          </Typography>
          <Typography 
            variant="h6" 
            textAlign="center"
            sx={{ 
              color: 'rgba(255, 255, 255, 0.8)',
              mb: 4,
              maxWidth: '600px',
              margin: '0 auto',
              px: 2
            }}
          >
            Профессиональные специалисты готовы помочь вам с любыми вопросами
          </Typography>

          <Grid container spacing={4} justifyContent="center" sx={{ mt: 4 }}>
            {teamMembers.map((member, index) => (
              <Grid item xs={12} sm={6} md={4} key={index} sx={{ display: 'flex' }}>
                <Card
                  sx={{
                    height: '100%',
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.8)',
                    borderRadius: 3,
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 25px 70px rgba(0, 0, 0, 0.15)',
                    }
                  }}
                >
                  <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                      <BusinessIcon sx={{ color: '#667eea', fontSize: 40 }} />
                      <Box>
                        <Typography variant="h6" sx={{ color: '#2d3748', fontWeight: 'bold' }}>
                          {member.name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#667eea', fontWeight: '600' }}>
                          {member.position}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Typography variant="body2" sx={{ color: '#718096', mb: 2, fontStyle: 'italic', flexGrow: 1 }}>
                      {member.specialization}
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box 
                        component="a" 
                        href={`tel:${member.phone}`}
                        sx={{ 
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          color: '#4a5568', 
                          textDecoration: 'none',
                          transition: 'all 0.2s ease',
                          p: 1,
                          borderRadius: 1,
                          '&:hover': { 
                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                            color: '#667eea',
                            transform: 'translateX(4px)'
                          }
                        }}
                      >
                        <PhoneIcon sx={{ fontSize: 18 }} />
                        {member.phone}
                      </Box>
                      <Box 
                        component="a" 
                        href={`mailto:${member.email}`}
                        sx={{ 
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          color: '#4a5568', 
                          textDecoration: 'none',
                          transition: 'all 0.2s ease',
                          p: 1,
                          borderRadius: 1,
                          '&:hover': { 
                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                            color: '#667eea',
                            transform: 'translateX(4px)'
                          }
                        }}
                      >
                        <EmailIcon sx={{ fontSize: 18 }} />
                        {member.email}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Экстренный контакт */}
        <Box textAlign="center">
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.85))',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.8)',
              borderRadius: 4,
              boxShadow: '0 25px 80px rgba(0, 0, 0, 0.15)',
              p: 4,
              maxWidth: '600px',
              margin: '0 auto',
            }}
          >
            <SupportAgentIcon sx={{ fontSize: 50, color: '#667eea', mb: 2 }} />
            <Typography variant="h4" sx={{ color: '#2d3748', fontWeight: 'bold', mb: 1 }}>
              Срочная помощь
            </Typography>
            <Typography variant="body1" sx={{ color: '#718096', mb: 3 }}>
              Для экстренных случаев и аварийных ситуаций
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<CallIcon />}
              onClick={() => window.location.href = 'tel:+375447139488'}
              sx={{
                borderRadius: '30px',
                px: 4,
                py: 2,
                fontWeight: '700',
                textTransform: 'none',
                fontSize: '1.1rem',
                background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
                boxShadow: '0 12px 35px rgba(255, 107, 107, 0.4)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, #ee5a52 0%, #d63031 100%)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 18px 45px rgba(255, 107, 107, 0.6)',
                },
              }}
            >
              Экстренный вызов: +375 (44) 713-94-88
            </Button>
          </Card>
        </Box>
      </Container>
    </Box>
  );
}