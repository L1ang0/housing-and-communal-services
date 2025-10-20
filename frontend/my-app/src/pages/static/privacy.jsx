import React from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  List, 
  ListItem, 
  ListItemText,
  Paper,
  Card,
  CardContent,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
    Security as SecurityIcon,
    PrivacyTip as PrivacyTipIcon,
    DataUsage as DataUsageIcon,
    Shield as ShieldIcon,
    Gavel as GavelIcon,
    AccountCircle as AccountCircleIcon,
    ExpandMore as ExpandMoreIcon,
    Email as EmailIcon,
    Phone as PhoneIcon
  } from '@mui/icons-material';

export function PrivacyPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const policySections = [
    {
      title: "1. Сбор информации",
      content: "Мы собираем только необходимую информацию для предоставления наших услуг. Это включает базовые данные профиля, контактную информацию и предпочтения, связанные с управлением жильем.",
      icon: <DataUsageIcon />
    },
    {
      title: "2. Использование данных",
      content: "Ваши данные используются исключительно для организации управления жильем, коммуникации между жильцами и администрацией, а также для улучшения качества наших услуг.",
      icon: <PrivacyTipIcon />
    },
    {
      title: "3. Защита информации",
      content: "Мы применяем современные методы шифрования и защиты данных. Все передаваемые данные защищены с помощью SSL-шифрования, а хранение осуществляется на защищенных серверах.",
      icon: <ShieldIcon />
    },
    {
      title: "4. Правовые основания",
      content: "Обработка данных осуществляется в соответствии с законодательством РБ о защите персональных данных. Мы соблюдаем все требования GDPR и местного законодательства.",
      icon: <GavelIcon />
    },
    {
      title: "5. Ваши права",
      content: "Вы можете запросить доступ, исправление или удаление ваших данных в любое время. Для этого обратитесь в службу поддержки или используйте соответствующие функции в вашем профиле.",
      icon: <AccountCircleIcon />
    }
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
            <SecurityIcon sx={{ fontSize: 50, color: '#1976d2' }} />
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
              Политика конфиденциальности
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                color: '#1976d2',
                opacity: 0.8,
                fontStyle: 'italic',
              }}
            >
              Ваша безопасность - наш приоритет
            </Typography>
          </Box>
        </Box>

        {/* Основная карточка с общими положениями */}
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
              Общие положения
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
              Настоящая Политика конфиденциальности регулирует порядок сбора, использования, хранения и раскрытия 
              информации, полученной от пользователей через приложение HomeHub. Мы стремимся защищать вашу 
              конфиденциальность и обеспечивать безопасность ваших персональных данных.
            </Typography>
          </CardContent>
        </Paper>

        {/* Список разделов политики */}
        <Box sx={{ mb: 4 }}>
          {policySections.map((section, index) => (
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
              <ListItem 
                alignItems="flex-start" 
                sx={{ 
                  py: 4,
                  px: 4,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 3,
                }}
              >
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
                  <ListItemText
                    primary={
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
                    }
                    secondary={
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          color: '#1976d2',
                          lineHeight: 1.7,
                          fontSize: '1.1rem',
                          opacity: 0.9,
                        }}
                      >
                        {section.content}
                      </Typography>
                    }
                  />
                </Box>
              </ListItem>
            </Card>
          ))}
        </Box>

        {/* Дополнительная информация */}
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
                <SecurityIcon sx={{ color: '#1976d2' }} />
                Контактная информация
                </Typography>
                <Typography 
                variant="body1" 
                sx={{ 
                    color: '#1976d2',
                    lineHeight: 1.6,
                    mb: 2,
                }}
                >
                Если у вас есть вопросы относительно нашей политики конфиденциальности, пожалуйста, свяжитесь с нами:
                </Typography>
                <Box 
                sx={{ 
                    display: 'flex', 
                    flexDirection: isMobile ? 'column' : 'row',
                    gap: 3,
                    mt: 3,
                }}
                >
                {/* Кликабельный email */}
                <Box 
                    component="a"
                    href="mailto:51ufumiz@gmail.com?subject=Вопрос о политике конфиденциальности&body=Здравствуйте! У меня вопрос относительно политики конфиденциальности:"
                    onClick={(e) => {
                    e.preventDefault();
                    window.location.href = 'mailto:51ufumiz@gmail.com?subject=Вопрос о политике конфиденциальности&body=Здравствуйте! У меня вопрос относительно политики конфиденциальности:';
                    }}
                    sx={{ 
                    flex: 1,
                    p: 3,
                    backgroundColor: 'rgba(33, 150, 243, 0.05)',
                    borderRadius: 2,
                    border: '2px solid rgba(33, 150, 243, 0.2)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    textDecoration: 'none',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    '&:hover': {
                        backgroundColor: 'rgba(33, 150, 243, 0.1)',
                        transform: 'translateY(-4px)',
                        borderColor: '#1976d2',
                        boxShadow: '0 8px 25px rgba(33, 150, 243, 0.3)',
                        '& .contact-icon': {
                        transform: 'scale(1.2) translateY(-2px)',
                        color: '#1565c0',
                        },
                        '& .contact-text': {
                        transform: 'translateX(4px)',
                        }
                    },
                    '&:active': {
                        transform: 'translateY(-2px)',
                    }
                    }}
                >
                    <Box sx={{ textAlign: 'center' }}>
                    <Box
                        className="contact-icon"
                        sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 60,
                        height: 60,
                        backgroundColor: 'rgba(33, 150, 243, 0.1)',
                        borderRadius: '50%',
                        mb: 2,
                        transition: 'all 0.3s ease',
                        border: '2px solid rgba(33, 150, 243, 0.3)',
                        }}
                    >
                        <EmailIcon sx={{ fontSize: 30, color: '#1976d2' }} />
                    </Box>
                    <Typography 
                        variant="h6" 
                        className="contact-text"
                        sx={{ 
                        color: '#1565c0', 
                        fontWeight: 'bold',
                        mb: 1,
                        transition: 'all 0.3s ease',
                        }}
                    >
                        Электронная почта
                    </Typography>
                    <Typography 
                        variant="body1" 
                        className="contact-text"
                        sx={{ 
                        color: '#1976d2',
                        transition: 'all 0.3s ease',
                        }}
                    >
                        51ufumiz@gmail.com
                    </Typography>
                    <Typography 
                        variant="caption" 
                        sx={{ 
                        color: '#42a5f5',
                        display: 'block',
                        mt: 1,
                        opacity: 0.8,
                        }}
                    >
                        Нажмите, чтобы написать
                    </Typography>
                    </Box>
                </Box>

                {/* Кликабельный телефон */}
                <Box 
                    component="a"
                    href="tel:+375447139488"
                    onClick={(e) => {
                    e.preventDefault();
                    window.location.href = 'tel:+375447139488';
                    }}
                    sx={{ 
                    flex: 1,
                    p: 3,
                    backgroundColor: 'rgba(33, 150, 243, 0.05)',
                    borderRadius: 2,
                    border: '2px solid rgba(33, 150, 243, 0.2)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    textDecoration: 'none',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    '&:hover': {
                        backgroundColor: 'rgba(33, 150, 243, 0.1)',
                        transform: 'translateY(-4px)',
                        borderColor: '#1976d2',
                        boxShadow: '0 8px 25px rgba(33, 150, 243, 0.3)',
                        '& .contact-icon': {
                        transform: 'scale(1.2) translateY(-2px)',
                        color: '#1565c0',
                        },
                        '& .contact-text': {
                        transform: 'translateX(4px)',
                        }
                    },
                    '&:active': {
                        transform: 'translateY(-2px)',
                    }
                    }}
                >
                    <Box sx={{ textAlign: 'center' }}>
                    <Box
                        className="contact-icon"
                        sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 60,
                        height: 60,
                        backgroundColor: 'rgba(33, 150, 243, 0.1)',
                        borderRadius: '50%',
                        mb: 2,
                        transition: 'all 0.3s ease',
                        border: '2px solid rgba(33, 150, 243, 0.3)',
                        }}
                    >
                        <PhoneIcon sx={{ fontSize: 30, color: '#1976d2' }} />
                    </Box>
                    <Typography 
                        variant="h6" 
                        className="contact-text"
                        sx={{ 
                        color: '#1565c0', 
                        fontWeight: 'bold',
                        mb: 1,
                        transition: 'all 0.3s ease',
                        }}
                    >
                        Телефон
                    </Typography>
                    <Typography 
                        variant="body1" 
                        className="contact-text"
                        sx={{ 
                        color: '#1976d2',
                        transition: 'all 0.3s ease',
                        }}
                    >
                        +375 (44) 713-84-88
                    </Typography>
                    <Typography 
                        variant="caption" 
                        sx={{ 
                        color: '#42a5f5',
                        display: 'block',
                        mt: 1,
                        opacity: 0.8,
                        }}
                    >
                        Нажмите, чтобы позвонить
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
            Последнее обновление: {new Date().toLocaleDateString('ru-RU')}
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}