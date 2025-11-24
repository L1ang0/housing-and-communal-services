import { Outlet, useNavigate } from 'react-router-dom';
import { CssBaseline, Container, Box, CircularProgress } from '@mui/material';
import { Header } from '../../widgets/Header/Header';
import { Footer } from '../../widgets/Footer/Footer';
import { useAuth } from '../../shared/hooks/useAuth'; 

export function BaseLayout() {
  const { isAuthenticated, user, logout, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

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
        currentUser={user} 
        onLogout={handleLogout}
      />
      <Container sx={{ py: 0, minHeight: 'calc(100vh - 200px)' }}>
        <Box component="main">
          <Outlet />
        </Box>
      </Container>
      <Footer />
    </>
  );
}