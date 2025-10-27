import React, { useState, useEffect } from 'react';
import { 
  Box, Container, Typography, Paper, CircularProgress, Alert, 
  CardActions, Button, Divider, Chip, Avatar, Stack, 
  Card, CardContent, Fade, Zoom, Tooltip, IconButton
} from '@mui/material';
import { 
  HourglassTop as HourglassTopIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Person as PersonIcon,
  LocationOn as LocationIcon,
  Receipt as ReceiptIcon,
  Security as SecurityIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { getPendingUnits, approveUnit, rejectUnit } from '../../shared/api/units';

export function AdminUnitRequestsPage() {
    const [pendingUnits, setPendingUnits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [processingId, setProcessingId] = useState(null);

    useEffect(() => {
        fetchPendingUnits();
    }, []);

    const fetchPendingUnits = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await getPendingUnits();
            setPendingUnits(response.data);
        } catch (err) {
            setError('Не удалось загрузить заявки. Убедитесь, что у вас есть права администратора.');
        } finally {
            setLoading(false);
        }
    };

    const handleReview = async (unitId, isApproved) => {
        try {
            setProcessingId(unitId);
            if (isApproved) {
                await approveUnit(unitId);
            } else {
                await rejectUnit(unitId);
            }
            setPendingUnits(prev => prev.filter(unit => unit.unitId !== unitId));
        } catch (err) {
            setError('Ошибка при обработке заявки. Попробуйте обновить страницу.');
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Заголовок с улучшенным дизайном */}
            <Fade in timeout={800}>
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 3, 
                    mb: 6,
                    p: 3,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: 4,
                    color: 'white',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                }}>
                    <Avatar sx={{ 
                        width: 60, 
                        height: 60, 
                        bgcolor: 'rgba(255,255,255,0.2)',
                        backdropFilter: 'blur(10px)'
                    }}>
                        <HourglassTopIcon fontSize="large" />
                    </Avatar>
                    <Box>
                        <Typography variant="h4" fontWeight="bold" gutterBottom>
                            Заявки на добавление объектов
                        </Typography>
                        <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                            {pendingUnits.length} заявок ожидают рассмотрения
                        </Typography>
                    </Box>
                    <Tooltip title="Обновить список">
                        <IconButton 
                            onClick={fetchPendingUnits} 
                            sx={{ 
                                ml: 'auto', 
                                color: 'white',
                                '&:hover': {
                                    bgcolor: 'rgba(255,255,255,0.2)',
                                    transform: 'rotate(180deg)',
                                    transition: 'transform 0.6s ease'
                                }
                            }}
                        >
                            <RefreshIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Fade>

            {error && (
                <Zoom in>
                    <Alert 
                        severity="error" 
                        sx={{ 
                            mb: 3, 
                            borderRadius: 3,
                            '& .MuiAlert-message': { fontWeight: 500 }
                        }}
                    >
                        {error}
                    </Alert>
                </Zoom>
            )}

            {loading ? (
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    minHeight: 300,
                    flexDirection: 'column',
                    gap: 3
                }}>
                    <CircularProgress size={60} thickness={4} />
                    <Typography variant="h6" color="text.secondary">
                        Загружаем заявки...
                    </Typography>
                </Box>
            ) : (
                pendingUnits.length > 0 ? (
                    <Stack spacing={3}>
                        {pendingUnits.map((unit, index) => (
                            <Zoom in key={unit.unitId} style={{ transitionDelay: `${index * 100}ms` }}>
                                <Card 
                                    elevation={4}
                                    sx={{
                                        borderRadius: 4,
                                        overflow: 'visible',
                                        background: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
                                        border: '1px solid rgba(0,0,0,0.05)',
                                        transition: 'all 0.3s ease',
                                        '&:hover': {
                                            transform: 'translateY(-4px)',
                                            boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                                            borderColor: 'primary.main'
                                        }
                                    }}
                                >
                                    <CardContent sx={{ p: 4 }}>
                                        {/* Заголовок с информацией о пользователе */}
                                        <Box sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 2, 
                                            mb: 3 
                                        }}>
                                            <Avatar sx={{ 
                                                bgcolor: 'primary.main',
                                                width: 48,
                                                height: 48
                                            }}>
                                                <PersonIcon />
                                            </Avatar>
                                            <Box>
                                                <Typography variant="h6" fontWeight="bold">
                                                    {unit.ownerFullName}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    @{unit.ownerUsername}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Divider sx={{ my: 2 }} />

                                        {/* Детали объекта */}
                                        <Stack spacing={2}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <LocationIcon color="primary" />
                                                <Box>
                                                    <Typography variant="subtitle2" color="text.secondary">
                                                        Адрес объекта
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight="medium">
                                                        {unit.address}, кв. {unit.apartmentNumber}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <ReceiptIcon color="primary" />
                                                <Box>
                                                    <Typography variant="subtitle2" color="text.secondary">
                                                        Лицевой счет
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight="medium">
                                                        {unit.personalAccount}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <SecurityIcon color="primary" />
                                                <Box>
                                                    <Typography variant="subtitle2" color="text.secondary">
                                                        Код подтверждения
                                                    </Typography>
                                                    <Chip 
                                                        label={unit.confirmationCode}
                                                        variant="filled"
                                                        color="info"
                                                        sx={{ 
                                                            fontWeight: 'bold',
                                                            fontSize: '1rem',
                                                            px: 1,
                                                            background: 'linear-gradient(45deg, #2196F3, #21CBF3)',
                                                            color: 'white'
                                                        }}
                                                    />
                                                </Box>
                                            </Box>
                                        </Stack>
                                    </CardContent>

                                    {/* Кнопки действий */}
                                    <CardActions sx={{ 
                                        p: 3, 
                                        pt: 0,
                                        justifyContent: 'flex-end',
                                        gap: 2
                                    }}>
                                        <Tooltip title="Отклонить заявку">
                                            <Button
                                                variant="outlined"
                                                color="error"
                                                startIcon={processingId === unit.unitId ? <CircularProgress size={16} /> : <CancelIcon />}
                                                onClick={() => handleReview(unit.unitId, false)}
                                                disabled={processingId === unit.unitId}
                                                sx={{
                                                    borderRadius: 3,
                                                    px: 3,
                                                    py: 1,
                                                    fontWeight: 'bold',
                                                    borderWidth: 2,
                                                    '&:hover': {
                                                        borderWidth: 2,
                                                        bgcolor: 'error.light',
                                                        color: 'white',
                                                        transform: 'scale(1.05)'
                                                    },
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                Отклонить
                                            </Button>
                                        </Tooltip>
                                        
                                        <Tooltip title="Одобрить заявку">
                                            <Button
                                                variant="contained"
                                                color="success"
                                                startIcon={processingId === unit.unitId ? <CircularProgress size={16} /> : <CheckCircleIcon />}
                                                onClick={() => handleReview(unit.unitId, true)}
                                                disabled={processingId === unit.unitId}
                                                sx={{
                                                    borderRadius: 3,
                                                    px: 4,
                                                    py: 1,
                                                    fontWeight: 'bold',
                                                    background: 'linear-gradient(45deg, #4CAF50, #45a049)',
                                                    boxShadow: '0 4px 15px rgba(76, 175, 80, 0.3)',
                                                    '&:hover': {
                                                        background: 'linear-gradient(45deg, #45a049, #4CAF50)',
                                                        boxShadow: '0 6px 20px rgba(76, 175, 80, 0.4)',
                                                        transform: 'scale(1.05)'
                                                    },
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                Одобрить
                                            </Button>
                                        </Tooltip>
                                    </CardActions>
                                </Card>
                            </Zoom>
                        ))}
                    </Stack>
                ) : (
                    <Fade in>
                        <Paper 
                            elevation={0}
                            sx={{ 
                                p: 8, 
                                textAlign: 'center', 
                                borderRadius: 4,
                                background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
                            }}
                        >
                            <CheckCircleIcon 
                                sx={{ 
                                    fontSize: 80, 
                                    color: 'success.main',
                                    mb: 3,
                                    opacity: 0.7
                                }} 
                            />
                            <Typography variant="h5" gutterBottom color="text.secondary">
                                Все заявки обработаны!
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                Новых заявок на рассмотрение нет. Вы успешно справились с работой!
                            </Typography>
                        </Paper>
                    </Fade>
                )
            )}
        </Container>
    );
}