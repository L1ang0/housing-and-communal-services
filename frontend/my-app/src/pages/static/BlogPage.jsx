import React, { useState } from 'react';
import { 
  Box, Typography, Grid, Card, CardContent, CardMedia, CardActions,
  Button, Container, Chip, Collapse, IconButton, Paper, Divider,
  List, ListItem, ListItemButton, ListItemText, ListItemIcon, TextField, Tooltip,
  useTheme, alpha
} from '@mui/material';
import {
  RssFeed as RssFeedIcon, CalendarToday as CalendarTodayIcon,
  ExpandMore as ExpandMoreIcon, Label as LabelIcon, Article as ArticleIcon,
  Email as EmailIcon, ArrowForward as ArrowForwardIcon,
  TrendingUp as TrendingUpIcon, Notifications as NotificationsIcon
} from '@mui/icons-material';
import { styled, keyframes } from '@mui/material/styles';

// --- ДАННЫЕ И ФУНКЦИИ (без изменений) ---
const formatDate = (date) => date.toLocaleString('ru-RU', { day: 'numeric', month: 'long' });
const today = new Date();
const getDateAgo = (days) => {
  const date = new Date();
  date.setDate(today.getDate() - days);
  return formatDate(date);
};
const pulseAnimation = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
`;
const allPosts = [
  { id: 1, title: 'Изменение тарифов на коммунальные услуги', date: getDateAgo(1), category: 'Важно', excerpt: 'Уважаемые жильцы! Информируем вас о плановом изменении тарифов...', fullText: 'В соответствии с постановлением №123, с 1 ноября вводятся новые тарифы. Тариф на холодное водоснабжение составит 1.5 руб/м³, на горячее - 5.8 руб/м³, на отопление - 2.2 руб/м².', image: 'news1.jpg', categoryColor: 'error' },
  { id: 2, title: 'Советы по экономии электроэнергии', date: getDateAgo(4), category: 'Советы', excerpt: 'Простые шаги, которые помогут вам сократить счета за электричество...', fullText: '1. Замените лампы накаливания на светодиодные. 2. Выключайте электроприборы из розетки. 3. Используйте бытовую технику с классом энергоэффективности А++.', image: 'news2.jpg', categoryColor: 'success' },
  { id: 3, title: 'Плановое отключение горячей воды', date: getDateAgo(6), category: 'Объявления', excerpt: 'В связи с проведением профилактических работ будет прекращена подача горячей воды.', fullText: 'Подача горячей воды будет приостановлена с 10:00 23 октября до 17:00 25 октября.', image: 'news3.jpg', categoryColor: 'warning' },
  { id: 4, title: 'Благоустройство дворовых территорий', date: getDateAgo(8), category: 'Новости', excerpt: 'Начинается прием заявок от жильцов на установку новых детских площадок.', fullText: 'Вы можете подать заявку на установку скамеек, урн, детских комплексов. Заявки принимаются до 15 ноября.', image: 'news4.jpg', categoryColor: 'info' },
  { id: 5, title: 'Новые правила парковки во дворах', date: getDateAgo(12), category: 'Новости', excerpt: 'С 1 декабря вступают в силу новые правила, регулирующие парковку автомобилей.', fullText: 'Парковка на газонах и тротуарах будет наказываться штрафом.', image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1170&q=80', categoryColor: 'info' },
];

const categories = ['Новости', 'Советы', 'Объявления', 'Важно'];

const ExpandMore = styled((props) => {
  const { expand, ...other } = props;
  return <IconButton {...other} />;
})(({ theme, expand }) => ({
  transform: !expand ? 'rotate(0deg)' : 'rotate(180deg)',
  marginLeft: 'auto',
  transition: theme.transitions.create('transform', { duration: theme.transitions.duration.shortest }),
}));

// --- КОМПОНЕНТ ДЛЯ КАРТОЧКИ СТАТЬИ (с исправленной анимацией) ---
const PostCard = ({ post, index }) => {
  const [expanded, setExpanded] = useState(false);
  const theme = useTheme();
  
  const handleExpandClick = () => setExpanded(!expanded);

  return (
    <Box sx={{ position: 'relative' }}>
      {/* Декоративные элементы для зигзага */}
      <Box sx={{
        position: 'absolute',
        top: '50%',
        [index % 2 === 0 ? 'right' : 'left']: { xs: '-40px', md: '-80px' },
        transform: 'translateY(-50%)',
        display: { xs: 'none', md: 'block' }
      }}>
        <Box sx={{
          width: '80px',
          height: '2px',
          background: `linear-gradient(90deg, ${theme.palette.primary.main}00, ${theme.palette.primary.main}80, ${theme.palette.primary.main}00)`,
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '-4px',
            [index % 2 === 0 ? 'right' : 'left']: 0,
            width: '10px',
            height: '10px',
            border: `2px solid ${theme.palette.primary.main}`,
            borderRadius: '50%',
            background: theme.palette.background.paper
          }
        }} />
      </Box>

      <Card sx={{
        height: '100%',
        width: {
          xs: '40vw',   // 90% ширины viewport на телефонах
          sm: '40vw',   // 80% на планшетах
          md: '530px',  // фиксированная на ноутбуках
          lg: '600px'   // фиксированная на больших экранах
        },

        display: 'flex',
        flexDirection: 'column',
        borderRadius: 4,
        boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
        transition: 'all 0.4s ease',
        background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.default, 0.8)} 100%)`,
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        position: 'relative',
        overflow: 'visible',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          borderTopLeftRadius: '16px',
          borderTopRightRadius: '16px'
        },
        '&:hover': {
          transform: 'translateY(-8px)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
        }
      }}>
        <CardMedia 
          component="img" 
          height="220" 
          image={post.image} 
          alt={post.title}
          sx={{
            objectFit: 'cover',
            transition: 'transform 0.4s ease',
            '&:hover': {
              transform: 'scale(1.05)'
            }
          }}
        />
        
        <CardContent sx={{ flexGrow: 1, p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Chip 
              label={post.category} 
              color={post.categoryColor || 'default'} 
              size="small" 
              sx={{ 
                fontWeight: 'bold',
                background: `linear-gradient(135deg, ${theme.palette[post.categoryColor]?.main || theme.palette.primary.main}20, ${theme.palette[post.categoryColor]?.main || theme.palette.primary.main}40)`,
                color: theme.palette[post.categoryColor]?.main || theme.palette.primary.main,
                border: `1px solid ${alpha(theme.palette[post.categoryColor]?.main || theme.palette.primary.main, 0.2)}`
              }} 
            />
            <Box display="flex" alignItems="center" gap={0.5} color="text.secondary">
              <CalendarTodayIcon sx={{ fontSize: '1rem', opacity: 0.7 }} />
              <Typography variant="caption" fontWeight="medium">{post.date}</Typography>
            </Box>
          </Box>
          
          <Typography variant="h6" component="h3" fontWeight="bold" gutterBottom sx={{ 
            lineHeight: 1.3,
            background: `linear-gradient(135deg, ${theme.palette.text.primary} 0%, ${alpha(theme.palette.text.primary, 0.8)} 100%)`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent'
          }}>
            {post.title}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
            {post.excerpt}
          </Typography>
        </CardContent>
        
        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <CardContent sx={{ pt: 0 }}>
            <Divider sx={{ mb: 2, opacity: 0.5 }} />
            <Typography paragraph variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              {post.fullText}
            </Typography>
          </CardContent>
        </Collapse>
        
        <CardActions sx={{ p: '0 20px 16px 20px', marginTop: 'auto' }}>
          <Tooltip title={expanded ? "Свернуть" : "Читать далее"}>
            <Button
              variant="text"
              endIcon={<ExpandMoreIcon sx={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />}
              onClick={handleExpandClick}
              sx={{
                color: 'primary.main',
                fontWeight: 'bold',
                '&:hover': {
                  background: alpha(theme.palette.primary.main, 0.04)
                }
              }}
            >
              {expanded ? "Свернуть" : "Читать далее"}
            </Button>
          </Tooltip>
        </CardActions>
      </Card>
    </Box>
  );
};

export function BlogPage() {
  const [activeCategory, setActiveCategory] = useState('Все');
  const theme = useTheme();
  
  const filteredPosts = allPosts.filter(post => 
    activeCategory === 'Все' || post.category === activeCategory
  );
  
  const featuredPost = filteredPosts.length > 0 ? filteredPosts[0] : null;
  const otherPosts = filteredPosts.slice(1);

  return (
    <Box sx={{ width: '100vw', position: 'relative', left: '50%', right: '50%', marginLeft: '-50vw', marginRight: '-50vw', background: '#f8f9fa', py: { xs: 4, md: 8 } }}>
      <Container maxWidth="lg">
      <Box textAlign="center" mb={8} sx={{ position: 'relative' }}>
      <Box sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100px',
            height: '100px',
            background: `linear-gradient(135deg, ${theme.palette.primary.main}20, ${theme.palette.primary.main}40)`,
            borderRadius: '50%',
            mb: 3,
            animation: `${pulseAnimation} 3s ease-in-out infinite`,
            border: `2px solid ${alpha(theme.palette.primary.main, 0.1)}`
          }}>
            <RssFeedIcon sx={{ fontSize: 50, color: 'primary.main' }} />
          </Box>
          <Typography variant="h2" component="h1" sx={{ 
            fontWeight: 'bold', 
            mb: 2,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
            fontSize: { xs: '2.5rem', md: '3.5rem' }
          }}>
            Наш Блог
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ 
            maxWidth: '600px', 
            mx: 'auto',
            fontSize: { xs: '1rem', md: '1.25rem' },
            background: `linear-gradient(135deg, ${theme.palette.text.secondary} 0%, ${alpha(theme.palette.text.secondary, 0.7)} 100%)`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent'
          }}>
            Актуальные новости, объявления и полезные советы от HomeHub
          </Typography>
          <Box sx={{
            width: '100px',
            height: '4px',
            background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            borderRadius: '2px',
            mx: 'auto',
            mt: 3,
            opacity: 0.8
          }} />
      </Box>
        <Grid container spacing={4}>
          {/* Сайдбар */}
          <Grid item xs={12} lg={4}>
            <Paper sx={{ 
              p: 3, 
              borderRadius: 4, 
              position: 'sticky',
              width: {
                xs: '80vw',   // 90% ширины viewport на телефонах
                sm: '80vw',   // 80% на планшетах
                md: '1000px',  // фиксированная на ноутбуках
                lg: '1100px'   // фиксированная на больших экранах
              }, 
              top: '100px', 
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
              background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.default, 0.8)} 100%)`,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              backdropFilter: 'blur(10px)'
            }}>
              <Box>
                <Typography variant="h6" fontWeight="bold" mb={2} sx={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  color: 'primary.main'
                }}>
                  <LabelIcon sx={{ mr: 1.5 }} />
                  Категории
                </Typography>
                <List sx={{ width: '100%' }}>
                  {['Все', ...categories].map(cat => (
                    <ListItem key={cat} disablePadding sx={{ mb: 1 }}>
                      <ListItemButton 
                        selected={activeCategory === cat}
                        onClick={() => setActiveCategory(cat)}
                        sx={{ 
                          borderRadius: 3,
                          border: activeCategory === cat ? `2px solid ${theme.palette.primary.main}` : `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                          background: activeCategory === cat ? 
                            `linear-gradient(135deg, ${theme.palette.primary.main}10, ${theme.palette.primary.main}20)` : 'transparent',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'translateX(8px)',
                            borderColor: theme.palette.primary.main
                          }
                        }}
                      >
                        <ListItemText 
                          primary={cat} 
                          primaryTypographyProps={{
                            fontWeight: activeCategory === cat ? 'bold' : 'normal',
                            color: activeCategory === cat ? 'primary.main' : 'text.primary'
                          }}
                        />
                        {activeCategory === cat && (
                          <ArrowForwardIcon sx={{ fontSize: '1rem', color: 'primary.main' }} />
                        )}
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Box>
              
              <Divider sx={{ my: 3, opacity: 0.5 }} />
              
              <Box>
                <Typography variant="h6" fontWeight="bold" mb={2} sx={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  color: 'secondary.main'
                }}>
                  <TrendingUpIcon sx={{ mr: 1.5 }} />
                  Популярное
                </Typography>
                <List sx={{ width: '100%' }}>
                  {allPosts.slice(0, 3).map(post => (
                    <ListItem key={post.id} disablePadding sx={{ mb: 2 }}>
                      <ListItemButton sx={{ 
                        borderRadius: 3,
                        alignItems: 'flex-start',
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                        }
                      }}>
                        <Box sx={{ flexGrow: 1 }}>
                          <ListItemText 
                            primary={post.title}
                            secondary={post.date}
                            primaryTypographyProps={{ fontWeight: 'medium', fontSize: '0.9rem' }}
                            secondaryTypographyProps={{ fontSize: '0.75rem' }}
                          />
                        </Box>
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Box>
            </Paper>
          </Grid>
          
           {/* Основной контент */}
           <Grid item xs={12} lg={8}>
            {/* Главная новость */}
            {featuredPost && (
              <Card sx={{ 
                mb: 6, 
                width: {
                  xs: '80vw',   // 90% ширины viewport на телефонах
                  sm: '80vw',   // 80% на планшетах
                  md: '1000px',  // фиксированная на ноутбуках
                  lg: '1100px'   // фиксированная на больших экранах
                },
                borderRadius: 4, 
                boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
                background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.default, 0.8)} 100%)`,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                overflow: 'hidden',
                position: 'relative'
              }}>
                <Box sx={{ position: 'relative' }}>
                  <CardMedia 
                    component="img" 
                    height="400" 
                    image={featuredPost.image} 
                    alt={featuredPost.title}
                    sx={{
                      objectFit: 'cover',
                      transition: 'transform 0.4s ease',
                      '&:hover': {
                        transform: 'scale(1.03)'
                      }
                    }}
                  />
                  <Box sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 100%)'
                  }} />
                </Box>
                
                <CardContent sx={{ p: { xs: 3, md: 5 }, position: 'relative' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                    <Chip 
                      label={featuredPost.category} 
                      color={featuredPost.categoryColor || 'default'} 
                      sx={{ 
                        fontWeight: 'bold',
                        background: `linear-gradient(135deg, ${theme.palette[featuredPost.categoryColor]?.main || theme.palette.primary.main}20, ${theme.palette[featuredPost.categoryColor]?.main || theme.palette.primary.main}40)`,
                        color: theme.palette[featuredPost.categoryColor]?.main || theme.palette.primary.main,
                        border: `1px solid ${alpha(theme.palette[featuredPost.categoryColor]?.main || theme.palette.primary.main, 0.2)}`
                      }} 
                    />
                    <Box display="flex" alignItems="center" gap={1} color="text.secondary">
                      <CalendarTodayIcon sx={{ fontSize: '1rem' }} />
                      <Typography variant="body2" fontWeight="medium">{featuredPost.date}</Typography>
                    </Box>
                  </Box>
                  
                  <Typography variant="h3" component="h2" fontWeight="bold" gutterBottom sx={{ 
                    lineHeight: 1.2,
                    background: `linear-gradient(135deg, ${theme.palette.text.primary} 0%, ${alpha(theme.palette.text.primary, 0.8)} 100%)`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    color: 'transparent'
                  }}>
                    {featuredPost.title}
                  </Typography>
                  
                  <Typography variant="h6" color="text.secondary" paragraph sx={{ mb: 3, lineHeight: 1.6, fontWeight: 'normal' }}>
                    {featuredPost.excerpt}
                  </Typography>
                  
                  <Typography paragraph variant="body1" sx={{ lineHeight: 1.7, color: 'text.primary' }}>
                    {featuredPost.fullText}
                  </Typography>
                </CardContent>
              </Card>
            )}

            {/* Зигзагообразное расположение постов */}
            <Box sx={{ position: 'relative' }}>
              {otherPosts.map((post, index) => (
                <Box 
                  key={post.id}
                  sx={{ 
                    display: 'flex',
                    justifyContent: index % 2 === 0 ? 'flex-start' : 'flex-end',
                    mb: 6,
                    position: 'relative'
                  }}
                >
                  <PostCard post={post} index={index} />
                </Box>
              ))}
            </Box>
          </Grid>
        </Grid>


        {/* --- НОВЫЙ БЛОК: ПОДПИСКА НА РАССЫЛКУ --- */}
        {/* Блок подписки на рассылку */}
        <Paper
          sx={{
            mt: 10,
            p: { xs: 4, md: 6 }, 
            borderRadius: 4,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
            color: 'white', 
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
          }}
        >
          <Box sx={{
            position: 'absolute',
            top: -50,
            right: -50,
            width: '150px',
            height: '150px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '50%'
          }} />
          <Box sx={{
            position: 'absolute',
            bottom: -30,
            left: -30,
            width: '100px',
            height: '100px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '50%'
          }} />
          
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '80px',
              height: '80px',
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '50%',
              mb: 3
            }}>
              <EmailIcon sx={{ fontSize: 40 }} />
            </Box>
            
            <Typography variant="h3" component="h3" fontWeight="bold" sx={{ mb: 2 }}>
              Будьте в курсе!
            </Typography>
            
            <Typography sx={{ 
              my: 3, 
              opacity: 0.9, 
              maxWidth: '500px', 
              mx: 'auto',
              fontSize: '1.1rem',
              lineHeight: 1.6
            }}>
              Подпишитесь на нашу рассылку, чтобы получать самые важные новости и объявления прямо на вашу почту.
            </Typography>
            
            <Box component="form" sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              mt: 4,
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2,
              maxWidth: '500px',
              mx: 'auto'
            }}>
              <TextField
                variant="filled"
                label="Ваш Email"
                type="email"
                sx={{ 
                  flexGrow: 1,
                  '& .MuiFilledInput-root': { 
                    backgroundColor: 'rgba(255,255,255,0.15)', 
                    borderRadius: '12px',
                    border: '2px solid rgba(255,255,255,0.2)',
                    color: 'white',
                    '&:hover, &.Mui-focused': {
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      borderColor: 'rgba(255,255,255,0.4)'
                    }
                  },
                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.8)' },
                  '& .MuiInputBase-input': { color: 'white' }
                }}
              />
              <Button
                type="submit"
                variant="contained"
                endIcon={<NotificationsIcon />}
                sx={{ 
                  borderRadius: '12px', 
                  px: 4, 
                  py: 2,
                  backgroundColor: 'white', 
                  color: 'primary.main',
                  fontWeight: 'bold',
                  minWidth: '160px',
                  '&:hover': { 
                    backgroundColor: '#f5f5f5',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.2)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                Подписаться
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}