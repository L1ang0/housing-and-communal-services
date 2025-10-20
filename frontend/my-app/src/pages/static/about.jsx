import React from 'react';
import { Box, Container, Typography, Avatar, Grid, Card, CardContent, useTheme } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import EngineeringIcon from '@mui/icons-material/Engineering';
import SecurityIcon from '@mui/icons-material/Security';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import PaymentIcon from '@mui/icons-material/Payment';
import NatureIcon from '@mui/icons-material/Nature';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { keyframes } from '@emotion/react';

const floatAnimation = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
`;

const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const cardGradients = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  'linear-gradient(135deg, #cd9cf2 0%, #f6f3ff 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)'
];

const avatarGradients = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  'linear-gradient(135deg, #cd9cf2 0%, #f6f3ff 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)'
];

const textGradients = [
  'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
  'linear-gradient(45deg, #f093fb 30%, #f5576c 90%)',
  'linear-gradient(45deg, #4facfe 30%, #00f2fe 90%)',
  'linear-gradient(45deg, #43e97b 30%, #38f9d7 90%)',
  'linear-gradient(45deg, #fa709a 30%, #fee140 90%)',
  'linear-gradient(45deg, #a8edea 30%, #fed6e3 90%)',
  'linear-gradient(45deg, #cd9cf2 30%, #f6f3ff 90%)',
  'linear-gradient(45deg, #ffecd2 30%, #fcb69f 90%)'
];

export function AboutPage() {
  const theme = useTheme();

  const features = [
    {
      icon: <HomeIcon fontSize="large" />,
      title: "Умный дом",
      description: "Цифровое управление всеми системами вашего дома в одном приложении"
    },
    {
      icon: <EngineeringIcon fontSize="large" />,
      title: "Быстрый ремонт",
      description: "Круглосуточная служба аварийных и ремонтных работ"
    },
    {
      icon: <PaymentIcon fontSize="large" />,
      title: "Онлайн-платежи",
      description: "Прозрачные расчеты и удобная оплата коммунальных услуг"
    },
    {
      icon: <SecurityIcon fontSize="large" />,
      title: "Безопасность",
      description: "Мониторинг и охрана жилого комплекса 24/7"
    },
    {
      icon: <SupportAgentIcon fontSize="large" />,
      title: "Поддержка",
      description: "Персональный менеджер для решения любых вопросов"
    },
    {
      icon: <AnalyticsIcon fontSize="large" />,
      title: "Аналитика",
      description: "Умный учет ресурсов и оптимизация расходов"
    },
    {
      icon: <NatureIcon fontSize="large" />,
      title: "Экология",
      description: "Внедрение зеленых технологий и забота об окружающей среде"
    },
    {
      icon: <TrendingUpIcon fontSize="large" />,
      title: "Развитие",
      description: "Постоянное улучшение сервиса и инфраструктуры"
    }
  ];

  const stats = [
    { number: "50K+", label: "Довольных жителей" },
    { number: "200+", label: "ЖК под управлением" },
    { number: "24/7", label: "Поддержка" },
    { number: "98%", label: "Успешных заявок" }
  ];

  return (
    <Box sx={{ width: 'full', minHeight: '100vh', py: 6 }}>
      <Container>
        {/* Hero Section */}
        <Box textAlign="center" mb={8}>
          <Typography 
            variant="h1" 
            component="h1" 
            gutterBottom 
            sx={{ 
              fontWeight: 800,
              fontSize: { xs: '2.5rem', md: '4rem' },
              background: 'linear-gradient(45deg, #2E327d 20%, #4C50af 40%, #66bb6a 60%, #8184c7 80%)',
              backgroundSize: '200% 200%',
              animation: `${gradientAnimation} 3s ease infinite`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block',
              mb: 2
            }}
          >
            HomeHub
          </Typography>
          <Typography 
            variant="h4" 
            color="text.secondary" 
            sx={{ 
              mt: 2,
              fontWeight: 300,
              maxWidth: '600px',
              mx: 'auto',
              background: 'linear-gradient(45deg, #666 30%, #999 90%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Будущее жилищно-коммунальных услуг уже здесь
          </Typography>
        </Box>

        {/* Features Grid */}
        <Grid container spacing={2} sx={{ mb: 8 }}>
          {features.map((feature, index) => {
            const currentCardGradient = cardGradients[index % cardGradients.length];
            const currentAvatarGradient = avatarGradients[index % avatarGradients.length];
            const currentTextGradient = textGradients[index % textGradients.length];

            return (
              <Grid item xs={12} sm={6} key={index}>
                <Card 
                  sx={{ 
                    width: {
                      xs: '90vw',   // 90% ширины viewport на телефонах
                      sm: '80vw',   // 80% на планшетах
                      md: '480px',  // фиксированная на ноутбуках
                      lg: '540px'   // фиксированная на больших экранах
                    },
                    minHeight: {
                      xs: '180px',
                      sm: '200px',
                      md: '240px',
                      lg: '260px'
                    },
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    '&:hover': {
                      transform: 'translateY(-8px) scale(1.02)',
                      boxShadow: '0 20px 40px rgba(76, 175, 80, 0.15)',
                      '& .feature-icon': {
                        animation: `${floatAnimation} 2s ease-in-out infinite`,
                        
                        transform: 'scale(1.1)'
                      }
                    }
                  }}
                >
                  <CardContent sx={{ p: 3, textAlign: 'center' }}>
                    <Avatar 
                      className="feature-icon"
                      sx={{ 
                        width: 70, 
                        height: 70, 
                        mb: 2, 
                        mx: 'auto',
                        background: currentAvatarGradient,
                        color: 'white',
                        boxShadow: '0 8px 20px rgba(76, 80, 175, 0.3)',
                        transition: 'all 0.4s ease'
                      }}
                    >
                      {feature.icon}
                    </Avatar>
                    <Typography 
                      variant="h6" 
                      gutterBottom 
                      sx={{ 
                        fontWeight: 700,
                        background: currentTextGradient,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontSize: '1.2rem',
                        mb: 2
                      }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography 
                      color="text.secondary" 
                      sx={{ 
                        lineHeight: 1.5,
                        fontSize: '1.0rem'
                      }}
                    >
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {/* Stats Section */}
        <Box sx={{ mb: 8 }}>
          <Card 
            sx={{ 
              borderRadius: 4,
              background: 'linear-gradient(135deg, #2E32d7 0%, #4C50af 100%)',
              color: 'white',
              boxShadow: '0 20px 40px rgba(46, 50, 135, 0.3)',
              overflow: 'hidden',
              position: 'relative'
            }}
          >
            <Box sx={{ p: 4 }}>
              <Typography 
                variant="h3" 
                textAlign="center" 
                gutterBottom 
                sx={{ fontWeight: 700, mb: 4 }}
              >
                HomeHub в цифрах
              </Typography>
              <Grid container spacing={4} justifyContent="center">
                {stats.map((stat, index) => (
                  <Grid item xs={6} sm={3} key={index}>
                    <Box textAlign="center">
                      <Typography 
                        variant="h2" 
                        sx={{ 
                          fontWeight: 800,
                          fontSize: { xs: '2rem', md: '3rem' },
                          mb: 1
                        }}
                      >
                        {stat.number}
                      </Typography>
                      <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 300 }}>
                        {stat.label}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Card>
        </Box>

        {/* Mission Section */}
        <Grid container spacing={6} alignItems="center" sx={{ mb: 8 }}>
          <Grid item xs={12} md={6}>
            <Card 
              sx={{ 
                borderRadius: 4,
                background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                p: 4,
                height: '100%'
              }}
            >
              <Typography 
                variant="h3" 
                gutterBottom 
                sx={{ 
                  fontWeight: 700,
                  background: 'linear-gradient(45deg, #2E7D32 30%, #4CAF50 90%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  mb: 3
                }}
              >
                Наша миссия
              </Typography>
              <Typography variant="h6" color="text.secondary" sx={{ lineHeight: 1.7, mb: 3 }}>
                Мы создаем комфортную и технологичную среду для жизни, где каждый житель 
                чувствует заботу и поддержку. HomeHub — это не просто управляющая компания, 
                а надежный партнер в решении всех бытовых вопросов.
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                Используя передовые технологии и индивидуальный подход, мы превращаем 
                стандартные ЖКХ-услуги в премиальный сервис, который экономит ваше время 
                и делает жизнь проще.
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box 
              sx={{ 
                borderRadius: 4,
                background: 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)',
                width: {
                  xs: '80vw',   // 90% ширины viewport на телефонах
                  sm: '80vw',   // 80% на планшетах
                  md: '935px',  // фиксированная на ноутбуках
                  lg: '1100px'   // фиксированная на больших экранах
                },
                height: {
                  xs: '90vw',   // 90% ширины viewport на телефонах
                  sm: '80vw',   // 80% на планшетах
                  md: '300px',  // фиксированная на ноутбуках
                  lg: '400px'   // фиксированная на больших экранах
                },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 20px 40px rgba(76, 175, 80, 0.3)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <Box 
                sx={{
                  position: 'absolute',
                  top: -50,
                  right: -50,
                  width: 200,
                  height: 200,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.1)'
                }}
              />
              <Box 
                sx={{
                  position: 'absolute',
                  bottom: -30,
                  left: -30,
                  width: 150,
                  height: 150,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.1)'
                }}
              />
              <Typography 
                variant="h4" 
                sx={{ 
                  color: 'white', 
                  fontWeight: 700,
                  textAlign: 'center',
                  px: 4,
                  zIndex: 1
                }}
              >
                Технологии для комфортной жизни
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}