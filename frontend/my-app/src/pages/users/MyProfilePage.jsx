import React, { useState, useEffect } from 'react';
import { Box, CircularProgress, Alert, Container } from '@mui/material';
import { getCurrentUser } from '../../shared/api/users';
import { ProfilePageContent } from './ProfilePageContent'; // Импортируем только контент

export function MyProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        setLoading(true);
        const data = await getCurrentUser();
        setUser(data);
      } catch (err) {
        setError(err.message || "Не удалось загрузить данные профиля");
      } finally {
        setLoading(false);
      }
    };
    fetchCurrentUser();
  }, []);

  if (loading) {
    return <Box display="flex" justifyContent="center" mt={5}><CircularProgress /></Box>;
  }

  if (error) {
    return <Container maxWidth="md" sx={{ py: 4 }}><Alert severity="error">{error}</Alert></Container>;
  }

  if (!user) {
    return <Container maxWidth="md" sx={{ py: 4 }}><Alert severity="warning">Не удалось найти пользователя</Alert></Container>;
  }

  // Передаем загруженного пользователя в компонент для отрисовки
  // isMyProfile={true} - флаг, что это точно наш профиль
  return <ProfilePageContent user={user} isMyProfile={true} />;
}