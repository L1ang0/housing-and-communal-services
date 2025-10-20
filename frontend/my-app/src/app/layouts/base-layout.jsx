import { Outlet, useNavigate } from 'react-router-dom';
import { CssBaseline, Container, Box, CircularProgress } from '@mui/material';
import { Header } from '../../widgets/Header/Header';
import { Footer } from '../../widgets/Footer/Footer';
import { useAuth } from '../../shared/hooks/useAuth'; // <-- Импортируем наш новый хук!

export function BaseLayout() {
  // Получаем все необходимые данные и функции прямо из контекста
  const { isAuthenticated, user, logout, loading } = useAuth();
  const navigate = useNavigate();

  // Функция выхода теперь просто вызывает logout из контекста
  // и перенаправляет на главную
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Пока приложение проверяет токен, показываем индикатор загрузки
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <CssBaseline />
      <Header 
        isAuthenticated={isAuthenticated} 
        currentUser={user} // Передаем user из контекста
        onLogout={handleLogout}
        // TODO: Логику уведомлений вернем позже
        // onMarkAsRead={handleMarkAsRead} 
      />
      <Container sx={{ py: 0, minHeight: 'calc(100vh - 200px)' }}>
        <Box component="main">
          {/* Outlet больше не нуждается в пропсе context, 
              так как дочерние компоненты могут сами использовать useAuth() */}
          <Outlet />
        </Box>
      </Container>
      <Footer />
    </>
  );
}