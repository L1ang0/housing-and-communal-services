import React, { useState, useMemo } from 'react';
import { 
  Box, Typography, Container, Paper, Accordion, AccordionSummary, AccordionDetails,
  TextField, Button, useTheme, alpha, CircularProgress, Alert, Grid, Fade, Zoom,
  Chip, Card, CardContent, InputAdornment, Slide
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon, QuestionAnswer as QuestionAnswerIcon,
  Psychology as PsychologyIcon, Send as SendIcon, Search as SearchIcon,
  Lightbulb as LightbulbIcon, Support as SupportIcon, Payment as PaymentIcon,
  Speed as SpeedIcon,
  CreditCard as CreditCardIcon,
  Build as BuildIcon,
  AccountCircle as AccountCircleIcon,
  Security as SecurityIcon
} from '@mui/icons-material';
import { keyframes } from '@mui/material/styles';
import { askAi } from '../../shared/api/ai';

const faqData = [
    {
      category: 'Показания счётчиков',
      icon: <SpeedIcon />,
      items: [
        { q: 'Как и когда передавать показания счётчиков?', a: 'Показания необходимо передавать ежемесячно, строго с 15 по 25 число. Вы можете сделать это через раздел "Передача показаний" в личном кабинете. Просто введите текущие значения в соответствующие поля и нажмите "Отправить".' },
        { q: 'Что делать, если я забыл передать показания вовремя?', a: 'Если вы не успели передать показания в установленный срок, начисление за текущий месяц будет произведено по вашему среднемесячному потреблению за последние 3 месяца. Как только вы передадите актуальные данные в следующем месяце, система автоматически сделает перерасчет.' },
        { q: 'Я ошибся при вводе показаний. Как это исправить?', a: 'Исправление уже переданных показаний через личный кабинет невозможно для обеспечения целостности данных. Пожалуйста, создайте обращение в разделе "Заявки" с темой "Корректировка показаний", приложив фотографию счётчика, и наш специалист внесет изменения вручную.' },
        { q: 'Нужно ли передавать показания, если я не пользовался водой/электричеством?', a: 'Да, обязательно. Если потребления не было, необходимо передать те же показания, что и в прошлом месяце. В противном случае система может рассчитать плату по среднему значению.' },
        { q: 'У меня новый счётчик. Как начать передавать показания?', a: 'После установки нового прибора учета необходимо вызвать специалиста для его опломбировки и составления акта ввода в эксплуатацию. После этого счётчик появится в вашем личном кабинете, и вы сможете передавать показания. Для вызова специалиста создайте заявку в разделе "Заявки".' }
      ]
    },
    {
      category: 'Оплата и квитанции',
      icon: <CreditCardIcon />,
      items: [
        { q: 'Где я могу найти и оплатить квитанцию?', a: 'Все ваши квитанции, как текущие, так и архивные, находятся в разделе "Счета". Вы можете просмотреть детализацию начислений, скачать квитанцию в PDF или оплатить её онлайн с помощью банковской карты.' },
        { q: 'Как быстро зачисляется онлайн-платеж?', a: 'Платежи, совершенные через наш личный кабинет, обычно зачисляются в течение нескольких минут. В редких случаях, из-за задержек на стороне банка, это может занять до 24 часов. Статус платежа вы всегда можете отследить в разделе "История оплат".' },
        { q: 'Взимается ли комиссия при онлайн-оплате?', a: 'Нет, при оплате через наш сервис HomeHub комиссия не взимается. Вы оплачиваете ровно ту сумму, которая указана в квитанции.' },
        { q: 'Что делать, если я оплатил, а долг все еще висит?', a: 'Пожалуйста, подождите 24 часа. Если по истечении этого времени долг не списался, создайте обращение в разделе "Заявки", приложив чек или скриншот об оплате. Мы оперативно разберемся в ситуации.' },
        { q: 'Могу ли я настроить автоплатеж?', a: 'В данный момент функция автоплатежа находится в разработке. Мы сообщим всем жильцам, как только она станет доступна. Следите за новостями в нашем блоге!' }
      ]
    },
    {
      category: 'Заявки и обращения',
      icon: <BuildIcon />,
      items: [
        { q: 'Как создать заявку на вызов мастера (сантехника, электрика)?', a: 'Перейдите в раздел "Заявки" и нажмите кнопку "Создать заявку". Выберите тип проблемы из списка, подробно опишите ситуацию в текстовом поле и, при необходимости, прикрепите фотографии. Укажите удобное время для визита мастера. Наша диспетчерская служба свяжется с вами для подтверждения.' },
        { q: 'Где отслеживать статус моей заявки?', a: 'Все ваши заявки и их текущие статусы (Открыта, В работе, Выполнена) отображаются в режиме реального времени в разделе "Заявки". Вы также будете получать push-уведомления в личном кабинете об изменении статуса.' },
        { q: 'Являются ли услуги мастера платными?', a: 'Работы, связанные с обслуживанием общедомового имущества (например, ремонт стояка), выполняются бесплатно. Работы внутри вашей квартиры (замена смесителя, ремонт розетки) являются платными согласно утвержденному прейскуранту. Стоимость будет согласована с вами до начала работ.' },
      ]
    },
    {
      category: 'Личный кабинет',
      icon: <AccountCircleIcon />,
      items: [
          { q: 'Как изменить свои личные данные (ФИО, телефон)?', a: 'Вы можете обновить свое полное имя, контактный телефон и email в разделе "Профиль" -> "Настройки". Обратите внимание, что изменение имени пользователя (логина) невозможно.' },
          { q: 'Как сменить пароль?', a: 'Для смены пароля перейдите в раздел "Профиль" -> "Безопасность". Вам потребуется ввести ваш текущий пароль и дважды новый пароль.' },
          { q: 'Я не могу войти в аккаунт, что делать?', a: 'Если вы забыли пароль, воспользуйтесь функцией "Забыли пароль?" на странице входа. Если вы уверены, что вводите правильные данные, но войти не удается, пожалуйста, обратитесь в техническую поддержку, создав заявку с темой "Проблема со входом".' }
      ]
    },
    {
        category: 'Безопасность и доступ',
        icon: <SecurityIcon />,
        items: [
            { q: 'Безопасно ли оплачивать услуги через сайт?', a: 'Абсолютно. Все платежи проводятся через защищенный банковский шлюз в соответствии со стандартом PCI DSS. Мы не храним данные вашей банковской карты.' },
            { q: 'Кто видит мои персональные данные?', a: 'Ваши персональные данные (ФИО, телефон, email) доступны только сотрудникам управляющей организации для выполнения заявок и связи с вами. Мы не передаем ваши данные третьим лицам.' },
        ]
    }
  ];

// Анимации
const floatAnimation = keyframes`
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(2deg); }
`;

const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const shimmerAnimation = keyframes`
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
`;

const slideInUp = keyframes`
  from { 
    opacity: 0;
    transform: translateY(30px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulseGlow = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(25, 118, 210, 0.4); }
  70% { box-shadow: 0 0 0 10px rgba(25, 118, 210, 0); }
  100% { box-shadow: 0 0 0 0 rgba(25, 118, 210, 0); }
`;

// --- ГЛАВНЫЙ КОМПОНЕНТ СТРАНИЦЫ ---
export function FAQPage() {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Состояния для нашего "ИИ-помощника"
  const [query, setQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  // Функция "умного поиска"
  const handleAiSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsThinking(true);
    setAiResponse('');

    try {
        // Отправляем запрос на наш бэкенд
        const answer = await askAi(query);
        setAiResponse(answer);
    } catch (error) {
        console.error("AI request failed:", error);
        setAiResponse('К сожалению, произошла ошибка при обращении к помощнику. Попробуйте снова позже.');
    } finally {
        setIsThinking(false);
    }
  };

  // Фильтрация FAQ по поисковому запросу
  const filteredFaqData = useMemo(() => {
    if (!searchQuery.trim()) return faqData;

    return faqData.map(category => ({
      ...category,
      items: category.items.filter(item => 
        item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.a.toLowerCase().includes(searchQuery.toLowerCase())
      )
    })).filter(category => category.items.length > 0);
  }, [searchQuery]);

  // Популярные вопросы для быстрого доступа
  const popularQuestions = [
    "Как передать показания счётчиков?",
    "Где оплатить квитанцию?",
    "Как создать заявку?",
    "Исправление ошибки в показаниях"
  ];

  return (
    <Box
      sx={{
        width: '100vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 50%, #f8f9fa 100%)',
        backgroundSize: '400% 400%',
        animation: `${gradientAnimation} 15s ease infinite`,
        minHeight: '100vh',
        py: { xs: 4, md: 8 },
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
        }
      }}
    >
      {/* Декоративные элементы */}
      <Box sx={{
        position: 'absolute',
        top: '10%',
        right: '5%',
        width: 100,
        height: 100,
        background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.1)} 0%, transparent 70%)`,
        borderRadius: '50%',
        animation: `${floatAnimation} 6s ease-in-out infinite`,
      }} />
      <Box sx={{
        position: 'absolute',
        bottom: '15%',
        left: '3%',
        width: 80,
        height: 80,
        background: `radial-gradient(circle, ${alpha(theme.palette.secondary.main, 0.1)} 0%, transparent 70%)`,
        borderRadius: '50%',
        animation: `${floatAnimation} 8s ease-in-out infinite 1s`,
      }} />

      {/* Контент внутри контейнера */}
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        {/* Шапка страницы */}
        <Fade in timeout={800}>
          <Box textAlign="center" mb={8}>
            <Box sx={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              width: 120, 
              height: 120, 
              background: `linear-gradient(135deg, ${theme.palette.primary.main}20, ${theme.palette.primary.main}40)`,
              borderRadius: '50%', 
              mb: 3, 
              animation: `${floatAnimation} 4s ease-in-out infinite`,
              position: 'relative',
              overflow: 'hidden',
              '&::after': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `linear-gradient(45deg, transparent, ${alpha('#fff', 0.3)}, transparent)`,
                animation: `${shimmerAnimation} 3s infinite`,
              }
            }}>
              <QuestionAnswerIcon sx={{ fontSize: 60, color: 'primary.main' }} />
            </Box>
            <Typography variant="h2" component="h1" sx={{ 
              fontWeight: 'bold', 
              mb: 2,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              animation: `${gradientAnimation} 5s ease infinite`,
              backgroundSize: '200% 200%'
            }}>
              Часто задаваемые вопросы
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ 
              maxWidth: 600, 
              mx: 'auto',
              animation: `${slideInUp} 0.8s ease-out`
            }}>
              Нашли ответ на свой вопрос? Если нет, наш умный помощник всегда готов помочь.
            </Typography>
          </Box>
        </Fade>

        {/* Поиск по FAQ */}
        <Slide in timeout={1000} direction="up">
          <Paper sx={{ 
            mb: 6, 
            p: 3, 
            borderRadius: 4,
            background: alpha(theme.palette.background.paper, 0.9),
            backdropFilter: 'blur(10px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            animation: `${pulseGlow} 2s infinite`
          }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Поиск по вопросам и ответам..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="primary" />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  '&:hover fieldset': {
                    borderColor: theme.palette.primary.main,
                  },
                }
              }}
            />
          </Paper>
        </Slide>

        {/* Популярные вопросы */}
        <Fade in timeout={1200}>
          <Box mb={6}>
            <Typography variant="h6" gutterBottom sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <LightbulbIcon color="primary" />
              Популярные вопросы
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {popularQuestions.map((question, index) => (
                <Chip
                  key={index}
                  label={question}
                  onClick={() => setSearchQuery(question.replace('?', ''))}
                  sx={{
                    borderRadius: 2,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    }
                  }}
                />
              ))}
            </Box>
          </Box>
        </Fade>

        {/* Список вопросов по категориям */}
        <Grid container spacing={4} justifyContent="center">
          <Grid item xs={12} md={10} lg={8}>
            {filteredFaqData.map((category, categoryIndex) => (
              <Zoom in timeout={800 + categoryIndex * 200} key={category.category}>
                <Box mb={6}>
                  <Card sx={{ 
                    mb: 3, 
                    borderRadius: 4,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.background.paper, 0.8)} 100%)`,
                    backdropFilter: 'blur(10px)',
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                  }}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="h5" gutterBottom sx={{ 
                        color: 'primary.main', 
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2
                      }}>
                        <Box sx={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: alpha(theme.palette.primary.main, 0.1)
                        }}>
                          {category.icon}
                        </Box>
                        {category.category}
                      </Typography>
                    </CardContent>
                  </Card>
                  
                  {category.items.map((item, index) => (
                    <Accordion 
                      key={index} 
                      expanded={expanded === `${category.category}-${index}`} 
                      onChange={handleAccordionChange(`${category.category}-${index}`)}
                      sx={{ 
                        mb: 2,
                        borderRadius: 3,
                        background: alpha(theme.palette.background.paper, 0.8),
                        backdropFilter: 'blur(10px)',
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                        transition: 'all 0.3s ease',
                        '&:before': { display: 'none' },
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                        },
                        '&.Mui-expanded': {
                          margin: '16px 0',
                          background: alpha(theme.palette.primary.main, 0.02),
                          border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                        }
                      }}
                    >
                      <AccordionSummary 
                        expandIcon={<ExpandMoreIcon sx={{ color: 'primary.main' }} />}
                        sx={{ 
                          borderRadius: 3,
                          '&:hover': {
                            background: alpha(theme.palette.primary.main, 0.04),
                          },
                          '&.Mui-expanded': {
                            borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                          }
                        }}
                      >
                        <Typography fontWeight="600" sx={{ 
                          color: expanded === `${category.category}-${index}` ? 'primary.main' : 'text.primary',
                          transition: 'color 0.3s ease'
                        }}>
                          {item.q}
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails sx={{ 
                        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.02)} 0%, transparent 100%)`,
                        borderRadius: '0 0 12px 12px'
                      }}>
                        <Typography color="text.secondary" sx={{ 
                          lineHeight: 1.7,
                          animation: expanded === `${category.category}-${index}` ? `${slideInUp} 0.5s ease-out` : 'none'
                        }}>
                          {item.a}
                        </Typography>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Box>
              </Zoom>
            ))}

            {filteredFaqData.length === 0 && (
              <Fade in timeout={500}>
                <Paper sx={{ 
                  p: 6, 
                  textAlign: 'center', 
                  borderRadius: 4,
                  background: alpha(theme.palette.background.paper, 0.8),
                  backdropFilter: 'blur(10px)'
                }}>
                  <SearchIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Ничего не найдено
                  </Typography>
                  <Typography color="text.secondary">
                    Попробуйте изменить поисковый запрос или задайте вопрос нашему помощнику
                  </Typography>
                </Paper>
              </Fade>
            )}
          </Grid>
        </Grid>

        {/* ИИ-помощник */}
        <Zoom in timeout={1500}>
          <Paper
            sx={{
              mt: 10, 
              p: { xs: 3, md: 4 }, 
              borderRadius: 4,
              background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.default, 0.7)} 100%)`,
              backdropFilter: 'blur(15px)',
              border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              }
            }}
          >
            <Box textAlign="center" mb={3}>
              <Box sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${theme.palette.primary.main}20, ${theme.palette.primary.main}40)`,
                mb: 2,
                animation: `${floatAnimation} 3s ease-in-out infinite`
              }}>
                <PsychologyIcon color="primary" sx={{ fontSize: 40 }} />
              </Box>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                Умный помощник
              </Typography>
              <Typography color="text.secondary">
                Задайте любой вопрос в свободной форме
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleAiSubmit} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
              <TextField
                fullWidth
                variant="outlined"
                label="Например, 'как оплатить квитанцию через приложение?'"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    background: alpha(theme.palette.background.paper, 0.8),
                    '&:hover fieldset': {
                      borderColor: theme.palette.primary.main,
                    },
                  },
                }}
                multiline
                maxRows={3}
              />
              <Button 
                type="submit" 
                variant="contained" 
                size="large" 
                endIcon={!isThinking && <SendIcon />}
                disabled={isThinking}
                sx={{
                  borderRadius: 3,
                  minWidth: 120,
                  height: 56,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  boxShadow: '0 4px 15px rgba(25, 118, 210, 0.3)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(25, 118, 210, 0.4)',
                  }
                }}
              >
                {isThinking ? <CircularProgress size={24} /> : 'Спросить'}
              </Button>
            </Box>

            {isThinking && (
              <Fade in timeout={500}>
                <Box sx={{
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 2, 
                  mt: 3, 
                  p: 3, 
                  borderRadius: 3,
                  background: alpha(theme.palette.primary.main, 0.03),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
                }}>
                  <CircularProgress size={20} />
                  <Typography color="text.secondary">
                    <i>Помощник анализирует ваш вопрос...</i>
                  </Typography>
                </Box>
              </Fade>
            )}

            {aiResponse && !isThinking && (
              <Fade in timeout={800}>
                <Alert 
                  severity={aiResponse.startsWith('К сожалению') ? 'warning' : 'success'} 
                  sx={{
                    mt: 3,
                    borderRadius: 3,
                    alignItems: 'flex-start',
                    '& .MuiAlert-message': {
                      width: '100%'
                    }
                  }}
                  icon={<PsychologyIcon />}
                >
                  <Typography sx={{ lineHeight: 1.7 }}>{aiResponse}</Typography>
                </Alert>
              </Fade>
            )}
          </Paper>
        </Zoom>
      </Container>
    </Box>
  );
}