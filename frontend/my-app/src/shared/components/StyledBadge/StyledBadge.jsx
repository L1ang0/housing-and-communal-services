import { styled } from '@mui/material/styles';
import Badge from '@mui/material/Badge';

// Определяем стили для каждого статуса
const statusStyles = {
  online: {
    backgroundColor: '#44b700',
    color: '#44b700',
  },
  away: {
    backgroundColor: '#ffc400', // Желтый
    color: '#ffc400',
  },
  offline: {
    backgroundColor: '#9e9e9e', // Серый
    color: '#9e9e9e',
  },
};

const StyledBadge = styled(Badge)(({ theme, status = 'offline' }) => ({
  '& .MuiBadge-badge': {
    ...statusStyles[status], // Применяем стили в зависимости от статуса
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    // Анимация "пульса" применяется только для статуса "онлайн"
    ...(status === 'online' && {
      '&::after': {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        animation: 'ripple 1.2s infinite ease-in-out',
        border: '1px solid currentColor',
        content: '""',
      },
    }),
  },
  '@keyframes ripple': {
    '0%': {
      transform: 'scale(.8)',
      opacity: 1,
    },
    '100%': {
      transform: 'scale(2.4)',
      opacity: 0,
    },
  },
}));

export default StyledBadge;