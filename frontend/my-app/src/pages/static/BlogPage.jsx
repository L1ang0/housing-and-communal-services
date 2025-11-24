import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Box, Typography, Grid, Card, CardContent, CardMedia, CardActions,
  Button, Container, Chip, Collapse, IconButton, Paper, Divider,
  List, ListItem, ListItemButton, ListItemText, useTheme, alpha,
  Dialog, DialogTitle, DialogContent, TextField, DialogActions, Fab, Tooltip, CircularProgress, Alert, Snackbar
} from '@mui/material';
import {
  RssFeed as RssFeedIcon, CalendarToday as CalendarTodayIcon,
  ExpandMore as ExpandMoreIcon, Label as LabelIcon, ArrowForward as ArrowForwardIcon,
  TrendingUp as TrendingUpIcon, Notifications as NotificationsIcon, Email as EmailIcon,
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon
} from '@mui/icons-material';
import axios from 'axios'; 
import { keyframes } from '@mui/material/styles';
import { useAuth } from '../../shared/hooks/useAuth';
import { getAllPosts, createPost, updatePost, deletePost } from '../../shared/api/blog';
import { useLocation } from 'react-router-dom';

// --- СТИЛИ И АНИМАЦИИ (из вашего кода) ---
const pulseAnimation = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
`;

// --- КОМПОНЕНТЫ ---

// Модальное окно для создания/редактирования поста (без изменений)
const PostEditor = ({ open, onClose, post, onSave }) => {
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [fullText, setFullText] = useState('');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (post) {
      setTitle(post.title || '');
      setExcerpt(post.excerpt || '');
      setFullText(post.fullText || '');
      setCategory(post.category || '');
      setImageUrl(post.imageUrl || '');
    } else {
      setTitle(''); setExcerpt(''); setFullText(''); setCategory(''); setImageUrl('');
    }
  }, [post, open]);
  
  const handleSave = () => {
    const postData = { title, excerpt, fullText, category, imageUrl };
    onSave(post ? { ...post, ...postData } : postData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{post ? 'Редактировать новость' : 'Создать новость'}</DialogTitle>
      <DialogContent>
        <TextField autoFocus margin="dense" label="Заголовок" fullWidth value={title} onChange={e => setTitle(e.target.value)} />
        <TextField margin="dense" label="Краткое содержание (анонс)" fullWidth multiline rows={3} value={excerpt} onChange={e => setExcerpt(e.target.value)} />
        <TextField margin="dense" label="Полный текст" fullWidth multiline rows={8} value={fullText} onChange={e => setFullText(e.target.value)} />
        <TextField margin="dense" label="Категория (напр. Важно, Новости)" fullWidth value={category} onChange={e => setCategory(e.target.value)} />
        <TextField margin="dense" label="URL изображения" fullWidth value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Отмена</Button>
        <Button onClick={handleSave} variant="contained">Сохранить</Button>
      </DialogActions>
    </Dialog>
  );
};

const gentlePulse = keyframes`
  0%, 100% { 
    transform: scale(1); 
    opacity: 1; 
  }
  50% { 
    transform: scale(1.02); 
    opacity: 0.95; 
  }
`;

const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
`;

const slideAnimation = keyframes`
  0% { transform: translateX(-100%); opacity: 0; }
  50% { opacity: 1; }
  100% { transform: translateX(100%); opacity: 0; }
`;

const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const getCategoryColor = (category) => {
  switch(category?.toLowerCase()) {
    case 'важно': return 'error';
    case 'советы': return 'success';
    case 'объявления': return 'warning';
    default: return 'info';
  }
};

// Компонент для карточки статьи (объединенный с вашим дизайном)
const PostCard = ({ post, index, isAdmin, onEdit, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const theme = useTheme();
  
  const categoryColor = getCategoryColor(post.category);
  const formattedDate = new Date(post.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

  return (
    <Box sx={{ position: 'relative' }}>
      {/* Декоративные элементы для зигзага */}
      <Box sx={{
        position: 'absolute', top: '50%', [index % 2 === 0 ? 'right' : 'left']: { xs: '-40px', md: '-80px' },
        transform: 'translateY(-50%)', display: { xs: 'none', md: 'block' }
      }}>
        <Box sx={{
          width: '80px', height: '2px', background: `linear-gradient(90deg, ${theme.palette.primary.main}00, ${theme.palette.primary.main}80, ${theme.palette.primary.main}00)`,
          position: 'relative',
          '&::after': {
            content: '""', position: 'absolute', top: '-4px', [index % 2 === 0 ? 'right' : 'left']: 0,
            width: '10px', height: '10px', border: `2px solid ${theme.palette.primary.main}`,
            borderRadius: '50%', background: theme.palette.background.paper
          }
        }} />
      </Box>

      <Card sx={{
        height: '100%',width: {
          xs: '90vw',
          sm: '90vw',
          md: '450px', 
          lg: '700px'  
        }, display: 'flex', flexDirection: 'column', borderRadius: 4, boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
        transition: 'all 0.4s ease', background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.default, 0.8)} 100%)`,
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`, position: 'relative', overflow: 'visible',
        '&::before': {
          content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: '4px',
          background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          borderTopLeftRadius: '16px', borderTopRightRadius: '16px'
        },
        '&:hover': { transform: 'translateY(-8px)', boxShadow: '0 20px 40px rgba(0,0,0,0.12)' }
      }}>
        {/* Кнопки управления для админа */}
        {isAdmin && (
          <Box sx={{ position: 'absolute', top: 16, right: 16, zIndex: 2, display: 'flex', gap: 1, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: '20px', p: 0.5 }}>
            <Tooltip title="Редактировать"><IconButton size="small" onClick={() => onEdit(post)}><EditIcon fontSize="inherit" /></IconButton></Tooltip>
            <Tooltip title="Удалить"><IconButton size="small" onClick={() => onDelete(post.id)}><DeleteIcon fontSize="inherit" color="error" /></IconButton></Tooltip>
          </Box>
        )}
        
        <CardMedia component="img" height="220" image={post.imageUrl || 'https://via.placeholder.com/600x220'} alt={post.title} sx={{ objectFit: 'cover' }}/>
        
        <CardContent sx={{ flexGrow: 1, p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Chip 
              label={post.category} 
              color={categoryColor} size="small" 
              sx={{ fontWeight: 'bold' }} 
            />
            <Box display="flex" alignItems="center" gap={0.5} color="text.secondary">
              <CalendarTodayIcon sx={{ fontSize: '1rem' }} />
              <Typography variant="caption" fontWeight="medium">{formattedDate}</Typography>
            </Box>
          </Box>
          <Typography variant="h6" component="h3" fontWeight="bold" gutterBottom sx={{ wordWrap: 'break-word' }}>
            {post.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6, wordWrap: 'break-word' }}>
            {post.excerpt}
          </Typography>
        </CardContent>
        
        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <CardContent sx={{ pt: 0 }}>
            <Divider sx={{ mb: 2 }} />
            <Typography paragraph variant="body2" color="text.secondary" sx={{ lineHeight: 1.7, wordWrap: 'break-word' }}>
              {post.fullText}
            </Typography>
          </CardContent>
        </Collapse>
        
        <CardActions sx={{ p: '0 20px 16px 20px', marginTop: 'auto' }}>
          <Button onClick={() => setExpanded(!expanded)} endIcon={<ExpandMoreIcon sx={{ transform: expanded ? 'rotate(180deg)' : 'none' }} />}>
            {expanded ? "Свернуть" : "Читать далее"}
          </Button>
        </CardActions>
      </Card>
    </Box>
  );
};

// --- ГЛАВНЫЙ КОМПОНЕНТ СТРАНИЦЫ ---
export function BlogPage() {
  const { isAdmin } = useAuth();
  const theme = useTheme();
  
  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [activeCategory, setActiveCategory] = useState('Все');
  
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const [featuredExpanded, setFeaturedExpanded] = useState(false);

  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const location = useLocation();
  const subscribeRef = useRef(null);


  useEffect(() => {
    if (location.hash === '#subscribe-form' && subscribeRef.current) {
      subscribeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [location]);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getAllPosts();
      setAllPosts(response.data);
    } catch (err) {
      setError("Не удалось загрузить новости.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditor = (post = null) => {
    setEditingPost(post);
    setEditorOpen(true);
  };
  
  const handleSavePost = async (postData) => {
    try {
      if (editingPost && editingPost.id) {
        await updatePost(editingPost.id, postData);
      } else {
        await createPost(postData);
      }
      fetchPosts();
    } catch (err) {
      setError("Не удалось сохранить новость.");
    }
  };
  
  const handleDeletePost = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить эту новость?')) {
      try {
        await deletePost(id);
        fetchPosts();
      } catch (err) {
        setError("Не удалось удалить новость.");
      }
    }
  };
  
  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) {
        showSnackbar('Пожалуйста, введите ваш email.', 'warning');
        return;
    }
    setIsSubscribing(true);
    try {
        const response = await axios.post('/api/subscribe', { email });
        showSnackbar(response.data.message || 'Вы успешно подписаны!', 'success');
        setEmail(''); // Очищаем поле после успеха
    } catch (err) {
        showSnackbar(err.response?.data?.message || 'Произошла ошибка.', 'error');
    } finally {
        setIsSubscribing(false);
    }
};

const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
};

  // --- Используем useMemo для оптимизации ---
  const categories = useMemo(() => [...new Set(allPosts.map(p => p.category))], [allPosts]);
  
  const filteredPosts = useMemo(() => allPosts.filter(post => 
    activeCategory === 'Все' || post.category === activeCategory
  ), [allPosts, activeCategory]);
  
  const featuredPost = filteredPosts.length > 0 ? filteredPosts[0] : null;
  const otherPosts = filteredPosts.slice(1);

  return (
    <Box sx={{ width: '100vw', position: 'relative', left: '50%', right: '50%', marginLeft: '-50vw', marginRight: '-50vw', background: '#f8f9fa', py: { xs: 0, md: 0 } }}>
      <Container maxWidth="xl"> {/* Используем xl для большего простора */}
        {/* Улучшенная шапка */}
        <Box 
        textAlign="center" 
        mb={5}
        sx={{
          position: 'relative',
          overflow: 'hidden',
          py: 8,
          background: `linear-gradient(135deg, 
            ${theme.palette.primary.main}05 0%, 
            ${theme.palette.secondary.main}08 50%, 
            ${theme.palette.primary.main}03 100%)`,
          borderRadius: '0 0 30% 30%',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `radial-gradient(circle at 30% 20%, ${theme.palette.primary.main}10 0%, transparent 50%),
                        radial-gradient(circle at 70% 80%, ${theme.palette.secondary.main}10 0%, transparent 50%)`,
          }
        }}
      >
        {/* Статичные фоновые элементы */}
        <Box
          sx={{
            position: 'absolute',
            top: '10%',
            left: '10%',
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.primary.main}25)`,
            opacity: 0.4,
            filter: 'blur(10px)'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: '15%',
            right: '15%',
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${theme.palette.secondary.main}15, ${theme.palette.secondary.main}25)`,
            opacity: 0.3,
            filter: 'blur(8px)'
          }}
        />

        {/* Главная иконка с мягкой анимацией */}
        <Box 
          sx={{ 
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 120,
            height: 120,
            background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.primary.main}30)`,
            borderRadius: '50%',
            mb: 4,
            animation: `${gentlePulse} 4s ease-in-out infinite`,
            boxShadow: `0 15px 35px ${theme.palette.primary.main}15, 
                        0 5px 15px ${theme.palette.primary.main}10,
                        inset 0 1px 0 ${theme.palette.primary.main}20`,
            '&::before': {
              content: '""',
              position: 'absolute',
              inset: 1,
              background: `linear-gradient(135deg, transparent, ${theme.palette.primary.main}10)`,
              borderRadius: '50%',
            }
          }}
        >
          <RssFeedIcon 
            sx={{ 
              fontSize: 60, 
              color: 'primary.main',
              
              filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))'
            }} 
          />
        </Box>

        {/* Заголовок с градиентным эффектом */}
        <Typography 
          variant="h1" 
          component="h1" 
          sx={{ 
            fontWeight: 800,
            mb: 3,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 50%, ${theme.palette.primary.main} 100%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            backgroundSize: '200% 100%',
            animation: `${gradientAnimation} 3s ease-in-out infinite alternate`,
            textShadow: '0 2px 10px rgba(0,0,0,0.05)',
            fontSize: { xs: '2.5rem', md: '3.5rem' },
            position: 'relative',
            display: 'inline-block',
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: -8,
              left: '25%',
              width: '50%',
              height: 3,
              background: `linear-gradient(90deg, transparent, ${theme.palette.primary.main}, transparent)`,
              borderRadius: 2,
              animation: `${slideAnimation} 2s ease-in-out infinite`
            }
          }}
        >
          Наш Блог
        </Typography>

        {/* Подзаголовок */}
        <Typography 
          variant="h5" 
          color="text.secondary" 
          sx={{ 
            maxWidth: 600,
            mx: 'auto',
            mb: 2,
            animation: `${fadeInUp} 1s ease-out 0.3s both`,
            lineHeight: 1.6,
            fontWeight: 300
          }}
        >
          Актуальные новости, объявления и полезные советы от HomeHub
        </Typography>

        {/* Декоративная линия */}
            <Box
              sx={{
            width: 100,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${theme.palette.primary.main}50, transparent)`,
            mx: 'auto',
            mt: 3,
            animation: `${slideAnimation} 3s ease-in-out infinite 1s`
              }}
            />
      </Box>
        
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Grid container spacing={5}>
          {/* Сайдбар */}
          <Grid item xs={12} lg={4}>
            {/* --- ИСПРАВЛЕНИЕ №1: ВОЗВРАЩАЕМ ШИРОКИЙ СТИЛЬ САЙДБАРУ --- */}
            <Paper sx={{ 
              p: 3, 
              borderRadius: 4, 
              position: 'sticky',
              top: '100px', 
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
              background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.default, 0.8)} 100%)`,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              backdropFilter: 'blur(10px)',
              // ВОТ ЭТО СВОЙСТВО ВОЗВРАЩАЕТ ШИРИНУ
              width: {
                xs: '90vw',
                sm: '90vw',
                md: '240px', // На средних экранах ширина будет по гриду
                lg: '380px'  // Фиксированная ширина на больших экранах
              },
              mx: {xs: 'auto', md: 0} // Центрируем на мобильных
            }}>
              {/* Категории */}
              <Box>
                <Typography variant="h6" fontWeight="bold" mb={2} sx={{ display: 'flex', alignItems: 'center', color: 'primary.main' }}><LabelIcon sx={{ mr: 1.5 }} />Категории</Typography>
                <List>
                  {['Все', ...categories].map(cat => (
                    <ListItem key={cat} disablePadding sx={{ mb: 1 }}>
                      <ListItemButton selected={activeCategory === cat} onClick={() => setActiveCategory(cat)} sx={{ borderRadius: 2 }}>
                        <ListItemText primary={cat} primaryTypographyProps={{ fontWeight: activeCategory === cat ? 'bold' : 'normal' }}/>
                        {activeCategory === cat && <ArrowForwardIcon fontSize="small" />}
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Box>
              
              <Divider sx={{ my: 3 }} />
              
              {/* Популярное */}
              <Box>
                <Typography variant="h6" fontWeight="bold" mb={2} sx={{ display: 'flex', alignItems: 'center', color: 'secondary.main' }}><TrendingUpIcon sx={{ mr: 1.5 }} />Популярное</Typography>
                <List>
                  {allPosts.slice(0, 3).map(post => (
                    <ListItem key={post.id} disablePadding><ListItemButton sx={{borderRadius: 2}}><ListItemText primary={post.title} secondary={new Date(post.createdAt).toLocaleDateString('ru-RU')} /></ListItemButton></ListItem>
                  ))}
                </List>
              </Box>
            </Paper>
          </Grid>
          
          {/* Основной контент */}
          <Grid item xs={12} md={8}>
            {loading ? (
                <Box sx={{display: 'flex', justifyContent: 'center', pt: 10}}><CircularProgress /></Box>
            ) : filteredPosts.length > 0 ? (
                <>
                {/* Главная новость */}
                {featuredPost && (
                    <Card sx={{ mb: 6, borderRadius: 4, boxShadow: '0 20px 40px rgba(0,0,0,0.12)', position: 'relative',display: 'flex',       // <-- Добавлено
                      flexDirection: 'column'
                      ,width: {
                      xs: '80vw',
                      sm: '80vw',
                      md: '680px', // На средних экранах ширина будет по гриду
                      lg: '1050px'  // Фиксированная ширина на больших экранах
                    },
                    mx: {xs: 'auto', md: 0}
                    ,height: {
                      xs: 'auto',
                      sm: 'auto',
                      md: 'auto', // На средних экранах ширина будет по гриду
                      lg: 'auto'  // Фиксированная ширина на больших экранах
                    },
                   }}>
                        {isAdmin && (
                            <Box sx={{ position: 'absolute', top: 16, right: 16, zIndex: 2, display: 'flex', gap: 1, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: '20px', p: 0.5 }}>
                                <Tooltip title="Редактировать"><IconButton size="small" onClick={() => handleOpenEditor(featuredPost)}><EditIcon fontSize="inherit" /></IconButton></Tooltip>
                                <Tooltip title="Удалить"><IconButton size="small" onClick={() => handleDeletePost(featuredPost.id)}><DeleteIcon fontSize="inherit" color="error" /></IconButton></Tooltip>
                            </Box>
                        )}

                        <CardMedia component="img" height="400" image={featuredPost.imageUrl || 'https://via.placeholder.com/800x400'} alt={featuredPost.title} />
                        <CardContent sx={{ p: { xs: 3, md: 4 }, flexGrow: 1 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Chip label={featuredPost.category} color={getCategoryColor(featuredPost.category)} />
                                <Typography variant="body2" color="text.secondary">{new Date(featuredPost.createdAt).toLocaleDateString('ru-RU', {day: 'numeric', month: 'long', year: 'numeric'})}</Typography>
                            </Box>
                            <Typography variant="h3" component="h2" fontWeight="bold" gutterBottom sx={{ wordWrap: 'break-word' }}>
                              {featuredPost.title}
                            </Typography>
                            <Typography variant="h6" color="text.secondary" paragraph sx={{ mb: 0, fontWeight: 'normal', wordWrap: 'break-word' }}> 
                              {featuredPost.excerpt}
                            </Typography>
                        </CardContent>

                        {/* Блок с полным текстом, который будет раскрываться */}
                        <Collapse in={featuredExpanded} timeout="auto" unmountOnExit>
                            <CardContent sx={{ pt: 0, px: { xs: 3, md: 4 } }}>
                                <Divider sx={{ mb: 3 }} />
                                <Typography paragraph sx={{ lineHeight: 1.7, wordWrap: 'break-word' }}>
                                  {featuredPost.fullText}
                                </Typography>
                            </CardContent>
                        </Collapse>
                    {/* Кнопка "Читать далее" */}
                    <CardActions sx={{ p: { xs: '0 24px 16px', md: '0 32px 24px' }, mt: 'auto' }}>
                            <Button
                                onClick={() => setFeaturedExpanded(!featuredExpanded)}
                                endIcon={<ExpandMoreIcon sx={{ transform: featuredExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />}
                            >
                                {featuredExpanded ? "Свернуть" : "Читать далее"}
                            </Button>
                        </CardActions>
                    </Card>
                )}
               <Box sx={{ position: 'relative' }}>
                    {otherPosts.map((post, index) => (
                    <Box key={post.id} sx={{ 
                        display: 'flex',
                        // --- ИСПРАВЛЕНИЕ №3: ВОЗВРАЩАЕМ ЛОГИКУ ЗИГЗАГА ---
                        justifyContent: index % 2 === 0 ? 'flex-start' : 'flex-end', 
                        mb: 8, 
                        position: 'relative' 
                    }}>
                        <PostCard post={post} index={index} isAdmin={isAdmin} onEdit={handleOpenEditor} onDelete={handleDeletePost} />
                    </Box>
                    ))}
                </Box>
                </>
            ) : (
                <Typography>Новостей по данной категории пока нет.</Typography>
            )}
          </Grid>
        </Grid>
        
        {/* Кнопка "Добавить" для админа (без изменений) */}
        {isAdmin && (
            <Tooltip title="Добавить новость"><Fab color="primary" sx={{ position: 'fixed', bottom: 32, right: 32 }} onClick={() => handleOpenEditor()}><AddIcon /></Fab></Tooltip>
        )}
        
        {/* Модальное окно редактора (без изменений) */}
        <PostEditor open={editorOpen} onClose={() => setEditorOpen(false)} post={editingPost} onSave={handleSavePost} />

        {/* Блок подписки на рассылку */}
        <Paper
        ref={subscribeRef}
        id="subscribe-form"
          sx={{
            mt: 5, mb: 5, p: { xs: 4, md: 6 }, borderRadius: 4,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
            color: 'white', textAlign: 'center', position: 'relative',
            overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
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
            
            <Box component="form" onSubmit={handleSubscribe} sx={{ display: 'flex', justifyContent: 'center', mt: 4, flexDirection: { xs: 'column', sm: 'row' }, gap: 2, maxWidth: '500px', mx: 'auto' }}>
            <TextField
                variant="filled"
                label="Ваш Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                sx={{ 
                    flexGrow: 1,
                    '& .MuiFilledInput-root': { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.2)', color: 'white', '&:hover, &.Mui-focused': { backgroundColor: 'rgba(255,255,255,0.2)', borderColor: 'rgba(255,255,255,0.4)' } },
                    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.8)' },
                    '& .MuiInputBase-input': { color: 'white' }
                }}
            />
              <Button
                type="submit"
                variant="contained"
                endIcon={isSubscribing ? <CircularProgress size={20} color="inherit" /> : <NotificationsIcon />}
                disabled={isSubscribing}
                sx={{ borderRadius: '12px', px: 4, py: 2, backgroundColor: 'white', color: 'primary.main', fontWeight: 'bold', minWidth: '160px', '&:hover': { backgroundColor: '#f5f5f5', transform: 'translateY(-2px)', boxShadow: '0 8px 20px rgba(0,0,0,0.2)' }, transition: 'all 0.3s ease' }}
            >
                {isSubscribing ? 'Подписка...' : 'Подписаться'}
            </Button>
            </Box>
        </Box>
    </Paper>
      </Container>
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({...snackbar, open: false})}>
                <Alert onClose={() => setSnackbar({...snackbar, open: false})} severity={snackbar.severity}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
    </Box>
  );
}