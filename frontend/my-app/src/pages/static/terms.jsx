import React from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Paper,
  Card,
  CardContent,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Description as DescriptionIcon,
  Gavel as GavelIcon,
  AccountBalance as AccountBalanceIcon,
  Security as SecurityIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  ExpandMore as ExpandMoreIcon,
  Email as EmailIcon,
  Phone as PhoneIcon
} from '@mui/icons-material';

export function TermsOfUsePage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const termsSections = [
    {
      title: "1. Общие положения",
      content: "Настоящие Условия использования регулируют отношения между вами и HomeHub относительно использования нашего сервиса. Регистрируясь в системе, вы подтверждаете свое согласие с этими условиями.",
      icon: <GavelIcon />,
      items: [
        "Регистрация в системе означает полное согласие с условиями",
        "HomeHub оставляет за собой право изменять условия",
        "Пользователь обязуется использовать сервис в законных целях"
      ]
    },
    {
      title: "2. Регистрация и учетная запись",
      content: "Для доступа к некоторым функциям сервиса требуется регистрация учетной записи. Вы несете ответственность за сохранность ваших учетных данных.",
      icon: <SecurityIcon />,
      items: [
        "Минимальный возраст для регистрации - 18 лет",
        "Запрещено создавать несколько аккаунтов",
        "Обязанность сохранения конфиденциальности данных входа"
      ]
    },
    {
      title: "3. Правила использования сервиса",
      content: "Вы соглашаетесь использовать сервис только в законных целях и соблюдать все применимые законы и правила.",
      icon: <CheckCircleIcon />,
      items: [
        "Запрещено размещение незаконного контента",
        "Не допускается нарушение работы системы",
        "Соблюдение правил сообщества обязательно"
      ]
    },
    {
      title: "4. Интеллектуальная собственность",
      content: "Все материалы, содержащиеся на сайте, включая тексты, графику, логотипы, являются собственностью HomeHub.",
      icon: <AccountBalanceIcon />,
      items: [
        "Запрещено копирование материалов без разрешения",
        "Пользовательский контент остается собственностью пользователя",
        "HomeHub получает лицензию на использование пользовательского контента"
      ]
    },
    {
      title: "5. Ограничения ответственности",
      content: "HomeHub не несет ответственности за любые косвенные убытки, возникшие в результате использования сервиса.",
      icon: <WarningIcon />,
      items: [
        "Сервис предоставляется «как есть»",
        "Не гарантируется бесперебойная работа системы",
        "Ограничение ответственности в пределах, разрешенных законом"
      ]
    },
    {
      title: "6. Прекращение доступа",
      content: "Мы оставляем за собой право приостановить или прекратить ваш доступ к сервису в случае нарушения условий.",
      icon: <CancelIcon />,
      items: [
        "Возможность блокировки при нарушении правил",
        "Право на удаление аккаунта",
        "Сохранение данных в течение установленного срока"
      ]
    }
  ];

  const prohibitedActions = [
    "Размещение ложной или вводящей в заблуждение информации",
    "Нарушение прав интеллектуальной собственности",
    "Распространение вредоносного программного обеспечения",
    "Попытки несанкционированного доступа к системе",
    "Спам и массовая рассылка сообщений",
    "Дискриминация и оскорбление других пользователей"
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 50%, #90caf9 100%)',
        py: 4,
        px: 5,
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
      <Container maxWidth="lg">
        {/* Заголовок */}
        <Box 
          display="flex" 
          alignItems="center" 
          mb={6} 
          gap={3}
          sx={{
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateX(8px)',
            }
          }}
        >
          <Box
            sx={{
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              borderRadius: '50%',
              p: 3,
              border: '1px solid rgba(255, 255, 255, 0.9)',
              boxShadow: '0 8px 32px rgba(33, 150, 243, 0.3)',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              '&:hover': {
                transform: 'scale(1.1) rotate(5deg)',
                boxShadow: '0 12px 40px rgba(33, 150, 243, 0.4)',
              }
            }}
          >
            <DescriptionIcon sx={{ fontSize: 50, color: '#1976d2' }} />
          </Box>
          <Box>
            <Typography 
              variant={isMobile ? "h3" : "h2"} 
              component="h1" 
              sx={{ 
                color: '#1565c0',
                fontWeight: 'bold',
                textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                mb: 1,
                transition: 'all 0.3s ease',
                '&:hover': {
                  textShadow: '0 4px 8px rgba(21, 101, 192, 0.3)',
                }
              }}
            >
              Условия пользования
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                color: '#1976d2',
                opacity: 0.8,
                fontStyle: 'italic',
              }}
            >
              Правила использования сервиса HomeHub
            </Typography>
          </Box>
        </Box>

        {/* Основная карточка с введением */}
        <Paper
          sx={{
            p: 4,
            mb: 6,
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            borderRadius: 3,
            boxShadow: '0 8px 32px rgba(33, 150, 243, 0.2)',
            position: 'relative',
            overflow: 'hidden',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 12px 40px rgba(33, 150, 243, 0.3)',
            },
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
          <CardContent sx={{ textAlign: 'center', p: 4 }}>
            <Typography 
              variant="h3" 
              gutterBottom 
              sx={{ 
                fontWeight: 'bold',
                color: '#1565c0',
                mb: 3,
                background: 'linear-gradient(135deg, #1565c0, #42a5f5)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Добро пожаловать в HomeHub
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                color: '#1976d2',
                lineHeight: 1.6,
                maxWidth: '800px',
                margin: '0 auto',
              }}
            >
              Прежде чем начать использование нашего сервиса управления жильем, пожалуйста, внимательно ознакомьтесь 
              с настоящими Условиями использования. Используя HomeHub, вы соглашаетесь соблюдать эти правила и политики.
            </Typography>
          </CardContent>
        </Paper>

        {/* Список разделов условий */}
        <Box sx={{ mb: 6 }}>
          {termsSections.map((section, index) => (
            <Card
              key={index}
              sx={{
                mb: 3,
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.8)',
                borderRadius: 3,
                boxShadow: '0 4px 20px rgba(33, 150, 243, 0.15)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                overflow: 'hidden',
                position: 'relative',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 8px 32px rgba(33, 150, 243, 0.25)',
                  '& .section-icon': {
                    transform: 'scale(1.1) rotate(5deg)',
                  },
                  '& .section-content': {
                    transform: 'translateX(8px)',
                  }
                },
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: '4px',
                  background: 'linear-gradient(180deg, #42a5f5, #1976d2, #1565c0)',
                }
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3, mb: 2 }}>
                  <Box
                    className="section-icon"
                    sx={{
                      backgroundColor: 'rgba(33, 150, 243, 0.1)',
                      borderRadius: '50%',
                      p: 2,
                      minWidth: '70px',
                      height: '70px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.3s ease',
                      border: '2px solid rgba(33, 150, 243, 0.3)',
                    }}
                  >
                    {React.cloneElement(section.icon, {
                      sx: { 
                        fontSize: 30, 
                        color: '#1976d2',
                      }
                    })}
                  </Box>

                  <Box className="section-content" sx={{ transition: 'all 0.3s ease', flex: 1 }}>
                    <Typography 
                      variant="h5" 
                      sx={{ 
                        fontWeight: 'bold',
                        color: '#1565c0',
                        mb: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      {section.title}
                      <ExpandMoreIcon 
                        sx={{ 
                          fontSize: 24,
                          color: '#42a5f5',
                          transition: 'transform 0.3s ease',
                          '.MuiCard:hover &': {
                            transform: 'rotate(180deg)',
                          }
                        }} 
                      />
                    </Typography>
                    
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        color: '#1976d2',
                        lineHeight: 1.7,
                        fontSize: '1.1rem',
                        opacity: 0.9,
                        mb: 2,
                      }}
                    >
                      {section.content}
                    </Typography>

                    <Box sx={{ pl: 2 }}>
                      {section.items.map((item, itemIndex) => (
                        <Box
                          key={itemIndex}
                          sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 1,
                            mb: 1,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              transform: 'translateX(4px)',
                            }
                          }}
                        >
                          <Box
                            sx={{
                              width: '6px',
                              height: '6px',
                              backgroundColor: '#1976d2',
                              borderRadius: '50%',
                              mt: 1,
                              flexShrink: 0,
                            }}
                          />
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: '#1976d2',
                              opacity: 0.8,
                            }}
                          >
                            {item}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Блок с запрещенными действиями */}
        <Paper
          sx={{
            p: 4,
            mb: 6,
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            borderRadius: 3,
            boxShadow: '0 8px 32px rgba(33, 150, 243, 0.2)',
            position: 'relative',
            overflow: 'hidden',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 12px 40px rgba(33, 150, 243, 0.3)',
            },
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #ff6b6b, #ff5252, #d32f2f)',
            }
          }}
        >
          <CardContent>
            <Typography 
              variant="h4" 
              gutterBottom 
              sx={{ 
                fontWeight: 'bold',
                color: '#d32f2f',
                mb: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <WarningIcon sx={{ color: '#d32f2f' }} />
              Запрещенные действия
            </Typography>
            <Typography 
              variant="body1" 
              sx={{ 
                color: '#1976d2',
                lineHeight: 1.6,
                mb: 3,
              }}
            >
              Следующие действия строго запрещены и могут привести к блокировке аккаунта:
            </Typography>
            <Box 
              sx={{ 
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
                gap: 2,
              }}
            >
              {prohibitedActions.map((action, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 2,
                    p: 2,
                    backgroundColor: 'rgba(211, 47, 47, 0.05)',
                    borderRadius: 2,
                    border: '1px solid rgba(211, 47, 47, 0.1)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(211, 47, 47, 0.08)',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 4px 12px rgba(211, 47, 47, 0.2)',
                    }
                  }}
                >
                  <CancelIcon sx={{ color: '#d32f2f', fontSize: 20, mt: 0.5 }} />
                  <Typography variant="body2" sx={{ color: '#1976d2', flex: 1 }}>
                    {action}
                  </Typography>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Paper>

        {/* Контактная информация */}
        <Paper
          sx={{
            p: 4,
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            borderRadius: 3,
            boxShadow: '0 8px 32px rgba(33, 150, 243, 0.2)',
            position: 'relative',
            overflow: 'hidden',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 12px 40px rgba(33, 150, 243, 0.3)',
            },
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
          <CardContent>
            <Typography 
              variant="h5" 
              gutterBottom 
              sx={{ 
                fontWeight: 'bold',
                color: '#1565c0',
                mb: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <EmailIcon sx={{ color: '#1976d2' }} />
              Вопросы по условиям
            </Typography>
            <Typography 
              variant="body1" 
              sx={{ 
                color: '#1976d2',
                lineHeight: 1.6,
                mb: 2,
              }}
            >
              Если у вас есть вопросы относительно наших условий использования, свяжитесь с нами:
            </Typography>
            <Box 
              sx={{ 
                display: 'flex', 
                flexDirection: isMobile ? 'column' : 'row',
                gap: 3,
                mt: 3,
              }}
            >
              <Box 
                component="a"
                href="mailto:51ufumiz@gmail?subject=Вопрос об условиях использования"
                sx={{ 
                  flex: 1,
                  p: 3,
                  backgroundColor: 'rgba(33, 150, 243, 0.05)',
                  borderRadius: 2,
                  border: '2px solid rgba(33, 150, 243, 0.2)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  '&:hover': {
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                    transform: 'translateY(-4px)',
                    borderColor: '#1976d2',
                    boxShadow: '0 8px 25px rgba(33, 150, 243, 0.3)',
                  }
                }}
              >
                <Box sx={{ textAlign: 'center' }}>
                  <EmailIcon sx={{ fontSize: 40, color: '#1976d2', mb: 1 }} />
                  <Typography variant="h6" sx={{ color: '#1565c0', fontWeight: 'bold', mb: 1 }}>
                    Электронная почта
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#1976d2' }}>
                    51ufumiz@gmail
                  </Typography>
                </Box>
              </Box>

              <Box 
                component="a"
                href="tel:+375447139488"
                sx={{ 
                  flex: 1,
                  p: 3,
                  backgroundColor: 'rgba(33, 150, 243, 0.05)',
                  borderRadius: 2,
                  border: '2px solid rgba(33, 150, 243, 0.2)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  '&:hover': {
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                    transform: 'translateY(-4px)',
                    borderColor: '#1976d2',
                    boxShadow: '0 8px 25px rgba(33, 150, 243, 0.3)',
                  }
                }}
              >
                <Box sx={{ textAlign: 'center' }}>
                  <PhoneIcon sx={{ fontSize: 40, color: '#1976d2', mb: 1 }} />
                  <Typography variant="h6" sx={{ color: '#1565c0', fontWeight: 'bold', mb: 1 }}>
                    Телефон
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#1976d2' }}>
                    +375 (44) 713-94-88
                  </Typography>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Paper>

        {/* Футер страницы */}
        <Box 
          sx={{ 
            textAlign: 'center', 
            mt: 6,
            p: 3,
          }}
        >
          <Typography 
            variant="body2" 
            sx={{ 
              color: '#1976d2',
              opacity: 0.7,
              fontStyle: 'italic',
            }}
          >
            Условия использования действительны с {new Date().toLocaleDateString('ru-RU')}
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}