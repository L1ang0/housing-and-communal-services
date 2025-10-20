import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Box, CircularProgress, Alert, Container } from '@mui/material';
import { getUserById } from '../../shared/api/users';
import { ProfilePageContent } from './ProfilePageContent'; // Импортируем новый компонент

// Эта страница теперь отвечает только за загрузку ЧУЖОГО профиля по ID
export function ProfilePage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id || isNaN(parseInt(id))) {
      setError("Некорректный ID пользователя.");
      setLoading(false);
      return;
    }

    const fetchUser = async () => {
      try {
        setLoading(true);
        const data = await getUserById(id);
        setUser(data);
      } catch (err) {
        setError(err.message || "Не удалось загрузить данные пользователя");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  if (loading) {
    return <Box display="flex" justifyContent="center" mt={5}><CircularProgress /></Box>;
  }

  if (error) {
    return <Container maxWidth="md" sx={{ py: 4 }}><Alert severity="error">{error}</Alert></Container>;
  }

  if (!user) {
    return <Container maxWidth="md" sx={{ py: 4 }}><Alert severity="warning">Пользователь не найден</Alert></Container>;
  }

  // isMyProfile={false} - флаг, что это может быть чужой профиль
  return <ProfilePageContent user={user} isMyProfile={false} />;
}