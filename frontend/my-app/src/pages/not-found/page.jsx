// pages/not-found/page.jsx

// 1. Исправляем импорты: добавляем React и хуки, которые будем использовать
import React, { useState, useEffect, useRef } from 'react';
import { Box, Button, Paper, Typography, keyframes, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';

// Анимации остаются без изменений
const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const cloudFloat = keyframes`
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(10px); }
`;

const keyFloat = keyframes`
  0%, 100% { transform: translateY(0) rotate(-5deg); }
  50% { transform: translateY(-8px) rotate(5deg); }
`;


export function NotFoundPage() {
  const theme = useTheme();
  const ref = useRef(null);
  
  // 2. Заменяем useMouse на стандартные хуки React
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event) => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        // Сохраняем позицию мыши относительно центра элемента
        setMousePosition({
          x: event.clientX - rect.left - rect.width / 2,
          y: event.clientY - rect.top - rect.height / 2,
        });
      }
    };
    
    // Добавляем слушатель события
    window.addEventListener('mousemove', handleMouseMove);
    
    // Убираем слушатель при размонтировании компонента
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []); // Пустой массив зависимостей означает, что эффект выполнится один раз

  // Рассчитываем поворот для эффекта параллакса на основе позиции мыши
  const rotateX = mousePosition.y / 30; // Уменьшаем интенсивность для более плавного эффекта
  const rotateY = -mousePosition.x / 30;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        background: `linear-gradient(135deg, #f5f7fa, #c3cfe2, #e2e8f0)`,
        backgroundSize: '200% 200%',
        animation: `${gradientAnimation} 15s ease infinite`,
        perspective: '1000px',
      }}
    >
      <Paper
        ref={ref}
        elevation={12}
        sx={{
          textAlign: 'center',
          width: '100%',
          maxWidth: '550px',
          py: { xs: 4, sm: 6 },
          px: { xs: 3, sm: 5 },
          borderRadius: 4,
          background: 'rgba(255, 255, 255, 0.7)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transition: 'transform 0.2s ease-out', // Сделаем переход более плавным
          animation: `${fadeIn} 0.8s ease-out`,
        }}
      >
        {/* SVG и остальной контент остаются без изменений */}
        <Box sx={{ mb: 2 }}>
          <svg width="150" height="150" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <path d="M 60 25 a 10 10 0 1 1 0 20 h -20 a 10 10 0 1 1 0 -20 Z" fill="#E0E7FF" style={{ animation: `${cloudFloat} 8s ease-in-out infinite` }}/>
            <path d="M 30 35 a 8 8 0 1 1 0 16 h -10 a 8 8 0 1 1 0 -16 Z" fill="#E0E7FF" style={{ animation: `${cloudFloat} 12s ease-in-out infinite 2s` }}/>
            <path d="M 80 50 L 50 25 L 20 50 V 85 H 80 Z" fill="#C7D2FE"/>
            <path d="M 80 50 L 50 25 L 20 50" fill="none" stroke="#6366F1" strokeWidth="2.5" strokeLinejoin="round"/>
            <rect x="20" y="50" width="60" height="35" fill="none" stroke="#6366F1" strokeWidth="2.5"/>
            <rect x="42" y="65" width="16" height="20" fill="#A5B4FC"/>
            <circle cx="55" cy="50" r="5" fill="#FFF" stroke="#6366F1" strokeWidth="1.5"/>
            <g style={{ animation: `${keyFloat} 4s ease-in-out infinite` }}>
              <circle cx="20" cy="55" r="7" fill="#FFD700" stroke="#B8860B" strokeWidth="1.5"/>
              <rect x="25" y="53" width="12" height="4" fill="#FFD700" stroke="#B8860B" strokeWidth="1.5"/>
              <rect x="37" y="51" width="2" height="8" fill="#FFD700" stroke="#B8860B" strokeWidth="1.5"/>
            </g>
          </svg>
        </Box>

        <Typography variant="h1" component="h1" sx={{ fontWeight: 800, fontSize: { xs: '4rem', sm: '6rem' }, background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', textShadow: '0 2px 8px rgba(0,0,0,0.1)', lineHeight: 1, mb: 1 }}>
          404
        </Typography>

        <Typography variant="h4" component="h2" sx={{ mb: 2, color: 'text.primary', fontWeight: 600, fontSize: { xs: '1.5rem', sm: '1.75rem' } }}>
          Страница не найдена
        </Typography>

        <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary', maxWidth: '450px', mx: 'auto' }}>
          Кажется, мы не смогли найти нужную дверь. Возможно, страница была перемещена, удалена или вы просто ввели неверный адрес.
        </Typography>

        <Button variant="contained" size="large" component={Link} to="/" sx={{ px: 5, py: 1.5, borderRadius: '50px', fontWeight: 600, textTransform: 'none', fontSize: '1rem', color: '#fff', background: `linear-gradient(45deg, ${theme.palette.primary.light}, ${theme.palette.primary.dark})`, boxShadow: `0 4px 20px ${theme.palette.primary.main}55`, transition: 'transform 0.3s ease, box-shadow 0.3s ease', '&:hover': { transform: 'translateY(-3px) scale(1.05)', boxShadow: `0 8px 25px ${theme.palette.primary.main}77` } }}>
          Вернуться на главную
        </Button>
      </Paper>
    </Box>
  );
}