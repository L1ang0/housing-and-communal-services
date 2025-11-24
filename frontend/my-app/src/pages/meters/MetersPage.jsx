import React, { useState, useEffect } from 'react';
import {
    Container, Box, Typography, Grid, Paper, TextField, Button,
    CircularProgress, Alert, Card, CardContent, Snackbar, Slide, 
    Divider, Chip, Fade, Zoom, Tooltip, Avatar,
    Collapse, useTheme, alpha
} from '@mui/material';
import { 
    Speed as SpeedIcon, 
    Send as SendIcon, 
    CheckCircle as CheckCircleIcon,
    Info as InfoIcon,
    ExpandMore as ExpandMoreIcon,
    ElectricBolt as ElectricIcon,
    WaterDrop as WaterIcon,
    LocalFireDepartment as HeatingIcon,
    GasMeter as GasIcon,
    History as HistoryIcon,
    CalendarMonth as CalendarIcon
} from '@mui/icons-material';
import { getMyMeters, submitMeterReading } from '../../shared/api/meters';

// Компонент для отображения истории показаний
const ReadingHistory = ({ readings }) => {
    if (!readings || readings.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center', py: 2 }}>
                История показаний отсутствует
            </Typography>
        );
    }

    return (
        <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
            {readings.map((reading, index) => (
                <Box key={reading.id} sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    py: 1,
                    borderBottom: index < readings.length - 1 ? '1px solid' : 'none',
                    borderColor: 'divider'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2">
                            {new Date(reading.readingDate).toLocaleDateString('ru-RU')}
                        </Typography>
                    </Box>
                    <Typography variant="body2" fontWeight="bold">
                        {reading.value}
                    </Typography>
                </Box>
            ))}
        </Box>
    );
};

// Получение иконки по типу услуги
const getServiceIcon = (serviceType) => {
    const icons = {
        'электричество': <ElectricIcon />,
        'электроэнергия': <ElectricIcon />,
        'вода': <WaterIcon />,
        'холодная вода': <WaterIcon />,
        'горячая вода': <WaterIcon />,
        'отопление': <HeatingIcon />,
        'тепло': <HeatingIcon />,
        'газ': <GasIcon />
    };
    
    return icons[serviceType.toLowerCase()] || <SpeedIcon />;
};

// Анимированная иконка для разворачивания
const ExpandableSection = ({ title, children, defaultExpanded = false }) => {
    const [expanded, setExpanded] = useState(defaultExpanded);
    
    return (
        <Box sx={{ mt: 2 }}>
            <Button 
                fullWidth 
                onClick={() => setExpanded(!expanded)}
                endIcon={<ExpandMoreIcon sx={{ 
                    transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease'
                }} />}
                sx={{ 
                    justifyContent: 'space-between',
                    textTransform: 'none',
                    color: 'text.secondary'
                }}
            >
                <Typography variant="body2" fontWeight="500">
                    {title}
                </Typography>
            </Button>
            <Collapse in={expanded}>
                {children}
            </Collapse>
        </Box>
    );
};

// Компонент для одной карточки счетчика
const MeterCard = ({ meter, onSubmit }) => {
    const [value, setValue] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [lastSubmitted, setLastSubmitted] = useState(null);
    const theme = useTheme();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!value) return;
        
        setIsSubmitting(true);
        const success = await onSubmit(meter.id, parseFloat(value));
        
        if (success) {
            setLastSubmitted(value);
            setValue('');
            setTimeout(() => setLastSubmitted(null), 3000);
        }
        setIsSubmitting(false);
    };

    const lastReading = meter.lastReadings?.[0];
    const hasHistory = meter.lastReadings && meter.lastReadings.length > 1;

    // Расчет рекомендуемого значения (последнее показание + среднее потребление)
    const getRecommendedValue = () => {
        if (!lastReading) return null;
        
        const readings = meter.lastReadings || [];
        if (readings.length < 2) return parseFloat(lastReading.value) + 1;
        
        // Простой расчет среднего потребления
        const recentReadings = readings.slice(0, 3);
        let totalDiff = 0;
        let count = 0;
        
        for (let i = 0; i < recentReadings.length - 1; i++) {
            totalDiff += recentReadings[i].value - recentReadings[i + 1].value;
            count++;
        }
        
        const avgConsumption = count > 0 ? totalDiff / count : 1;
        return parseFloat(lastReading.value) + avgConsumption;
    };

    const recommendedValue = getRecommendedValue();

    return (
        <Zoom in timeout={800}>
            <Card 
                elevation={2} 
                sx={{ 
                    borderRadius: 3,
                    width: '540px',
                    transition: 'all 0.3s ease-in-out',
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.03)} 0%, ${alpha(theme.palette.background.paper, 1)} 100%)`,
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                    '&:hover': { 
                        transform: 'translateY(-4px)',
                        boxShadow: 4,
                        border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
                    }
                }}
            >
                <CardContent sx={{ p: 3 }}>
                    {/* Заголовок карточки */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                        <Avatar 
                            sx={{ 
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                color: 'primary.main',
                                width: 48,
                                height: 48
                            }}
                        >
                            {getServiceIcon(meter.serviceTypeName)}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" fontWeight="bold" gutterBottom>
                                {meter.serviceTypeName}
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                                <Chip 
                                    size="small" 
                                    label={`С/Н: ${meter.serialNumber}`}
                                    variant="outlined"
                                />
                                <Chip 
                                    size="small" 
                                    label={meter.unitOfMeasurement}
                                    color="primary"
                                    variant="filled"
                                />
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                                {meter.unitAddress}
                            </Typography>
                        </Box>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    {/* Последнее показание */}
                    {lastReading && (
                        <Fade in timeout={600}>
                            <Box sx={{ 
                                p: 2, 
                                background: alpha(theme.palette.success.main, 0.05),
                                borderRadius: 2,
                                border: `1px solid ${alpha(theme.palette.success.main, 0.1)}`,
                                mb: 2
                            }}>
                                <Typography variant="body2" fontWeight="500" color="success.main" gutterBottom>
                                    Последнее показание
                                </Typography>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant="h6" fontWeight="bold" color="success.main">
                                        {lastReading.value} {meter.unitOfMeasurement}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {new Date(lastReading.readingDate).toLocaleDateString('ru-RU')}
                                    </Typography>
                                </Box>
                            </Box>
                        </Fade>
                    )}

                    {/* Форма подачи показаний */}
                    <form onSubmit={handleSubmit}>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                            <Box sx={{ flex: 1 }}>
                                <TextField
                                    fullWidth
                                    size="medium"
                                    label={`Новое показание, ${meter.unitOfMeasurement}`}
                                    type="number"
                                    inputProps={{ 
                                        step: "0.001",
                                        min: lastReading ? lastReading.value : "0"
                                    }}
                                    value={value}
                                    onChange={(e) => setValue(e.target.value)}
                                    required
                                    helperText={recommendedValue && !value ? `Рекомендуемое: ${recommendedValue.toFixed(3)}` : ' '}
                                    error={lastReading && value && parseFloat(value) < lastReading.value}
                                    FormHelperTextProps={{
                                        sx: { 
                                            opacity: recommendedValue && !value ? 1 : 0,
                                            transition: 'opacity 0.3s ease'
                                        }
                                    }}
                                />
                            </Box>
                            <Tooltip title={lastReading && value && parseFloat(value) < lastReading.value ? "Новое показание не может быть меньше предыдущего" : "Отправить показания"}>
                                <span>
                                    <Button 
                                        type="submit" 
                                        variant="contained" 
                                        endIcon={isSubmitting ? <CircularProgress size={16} /> : <SendIcon />}
                                        disabled={isSubmitting || (lastReading && value && parseFloat(value) < lastReading.value)}
                                        sx={{ 
                                            minWidth: 120,
                                            height: '56px',
                                            background: lastSubmitted ? theme.palette.success.main : undefined
                                        }}
                                    >
                                        {isSubmitting ? 'Отправка...' : lastSubmitted ? 'Успешно!' : 'Подать'}
                                    </Button>
                                </span>
                            </Tooltip>
                        </Box>
                    </form>

                    {/* История показаний */}
                    {hasHistory && (
                        <ExpandableSection title="История показаний" defaultExpanded={false}>
                            <ReadingHistory readings={meter.lastReadings} />
                        </ExpandableSection>
                    )}
                </CardContent>
            </Card>
        </Zoom>
    );
};

// Главный компонент страницы
export function MetersPage() {
    const [meters, setMeters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const [lastUpdate, setLastUpdate] = useState(null);

    useEffect(() => {
        fetchMeters();
    }, []);

    const fetchMeters = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getMyMeters();
            setMeters(response.data);
            setLastUpdate(new Date());
        } catch (err) {
            setError('Не удалось загрузить список ваших счетчиков.');
            showSnackbar('Ошибка при загрузке данных', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleReadingSubmit = async (meterId, value) => {
        try {
            await submitMeterReading(meterId, value);
            showSnackbar('Показания успешно переданы!', 'success');
            // Обновляем список, чтобы увидеть новые "последние показания"
            await fetchMeters();
            return true;
        } catch (err) {
            showSnackbar(err.response?.data?.message || 'Ошибка при передаче показаний.', 'error');
            return false;
        }
    };

    const showSnackbar = (message, severity = 'info') => setSnackbar({ open: true, message, severity });

    return (
        <Fade in timeout={800}>
            <Container maxWidth="lg" sx={{ py: 4 }}>
                {/* Заголовок страницы */}
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    mb: 4,
                    flexWrap: 'wrap',
                    gap: 2
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{
                            background: 'linear-gradient(135deg, #1976d2 0%, #115293 100%)',
                            borderRadius: 3,
                            p: 1.5,
                            color: 'white'
                        }}>
                            <SpeedIcon sx={{ fontSize: 32 }} />
                        </Box>
                        <Box>
                            <Typography variant="h4" fontWeight="bold" gutterBottom>
                                Подача показаний
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                Управление приборами учета
                            </Typography>
                        </Box>
                    </Box>
                    
                    <Button 
                        variant="outlined" 
                        onClick={fetchMeters}
                        disabled={loading}
                        startIcon={loading ? <CircularProgress size={16} /> : <HistoryIcon />}
                    >
                        Обновить
                    </Button>
                </Box>

                {/* Информационный баннер */}
                <Alert 
                    severity="info" 
                    sx={{ 
                        mb: 4, 
                        borderRadius: 3,
                        background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)'
                    }}
                    icon={<InfoIcon />}
                >
                    <Typography variant="body1" fontWeight="500">
                        Рекомендуется подавать показания с 20 по 25 число каждого месяца
                    </Typography>
                    {lastUpdate && (
                        <Typography variant="body2" sx={{ mt: 0.5, opacity: 0.8 }}>
                            Данные обновлены: {lastUpdate.toLocaleTimeString('ru-RU')}
                        </Typography>
                    )}
                </Alert>

                {/* Состояние загрузки */}
                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                        <Box sx={{ textAlign: 'center' }}>
                            <CircularProgress size={60} thickness={4} />
                            <Typography variant="h6" sx={{ mt: 2 }}>Загружаем ваши счетчики...</Typography>
                        </Box>
                    </Box>
                )}

                {/* Ошибка */}
                {error && (
                    <Alert 
                        severity="error" 
                        sx={{ mb: 3, borderRadius: 3 }}
                        action={
                            <Button color="inherit" size="small" onClick={fetchMeters}>
                                Повторить
                            </Button>
                        }
                    >
                        {error}
                    </Alert>
                )}
                
                {/* Список счетчиков */}
                {!loading && !error && (
                    meters.length > 0 ? (
                        <Grid container spacing={3}>
                            {meters.map((meter, index) => (
                                <Grid item xs={12} lg={6} key={meter.id}>
                                    <MeterCard 
                                        meter={meter} 
                                        onSubmit={handleReadingSubmit}
                                    />
                                </Grid>
                            ))}
                        </Grid>
                    ) : (
                        <Paper 
                            variant="outlined" 
                            sx={{ 
                                p: 6, 
                                textAlign: 'center', 
                                borderRadius: 3,
                                background: 'linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%)'
                            }}
                        >
                            <SpeedIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                            <Typography variant="h5" color="text.secondary" gutterBottom>
                                Счетчики не найдены
                            </Typography>
                            <Typography color="text.secondary" sx={{ mb: 3 }}>
                                У вас нет привязанных приборов учета.
                            </Typography>
                            <Button variant="contained" size="large">
                                Обратиться в УК
                            </Button>
                        </Paper>
                    )
                )}

                {/* Уведомления */}
                <Snackbar 
                    open={snackbar.open} 
                    autoHideDuration={4000} 
                    onClose={() => setSnackbar({...snackbar, open: false})} 
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} 
                    TransitionComponent={Slide}
                >
                    <Alert 
                        onClose={() => setSnackbar({...snackbar, open: false})} 
                        severity={snackbar.severity} 
                        sx={{ 
                            width: '100%', 
                            borderRadius: 3, 
                            boxShadow: 3,
                            alignItems: 'center'
                        }}
                        iconMapping={{
                            success: <CheckCircleIcon fontSize="inherit" />,
                        }}
                    >
                        <Typography fontWeight="500">
                            {snackbar.message}
                        </Typography>
                    </Alert>
                </Snackbar>
            </Container>
        </Fade>
    );
}