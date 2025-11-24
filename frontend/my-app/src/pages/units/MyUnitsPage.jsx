import React, { useState, useEffect, useMemo } from 'react';
import { 
  Box, Container, Typography, Paper, Grid, TextField, Button, 
  CircularProgress, Alert, Chip, Card, CardContent, Divider,
  Fade, Slide, Zoom, InputAdornment, Collapse, CardActions,
  IconButton, Tooltip, alpha
} from '@mui/material';
import { 
  AddHomeWork as AddHomeWorkIcon, 
  Apartment as ApartmentIcon, 
  VpnKey as VpnKeyIcon,
  LocationOn as LocationOnIcon,
  Numbers as NumbersIcon,
  AccountCircle as AccountCircleIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon,
  History as HistoryIcon,
  ExpandMore as ExpandMoreIcon,
  ContentCopy as ContentCopyIcon,
  SquareFoot as SquareFootIcon,
  CalendarToday as CalendarTodayIcon,
  Person as PersonIcon,
  People
} from '@mui/icons-material';
import { getMyUnits, requestNewUnit } from '../../shared/api/units';

// Функция для красивого отображения статуса
const UnitStatusChip = ({ status }) => {
    const statusMap = {
        PENDING: { 
            label: 'На проверке', 
            color: 'warning',
            icon: <PendingIcon sx={{ fontSize: 16 }} />,
            gradient: 'linear-gradient(135deg, #ff9800, #ffb74d)'
        },
        CONFIRMED: { 
            label: 'Подтвержден', 
            color: 'success',
            icon: <CheckCircleIcon sx={{ fontSize: 16 }} />,
            gradient: 'linear-gradient(135deg, #4caf50, #66bb6a)'
        },
        REJECTED: { 
            label: 'Отклонен', 
            color: 'error',
            icon: <CancelIcon sx={{ fontSize: 16 }} />,
            gradient: 'linear-gradient(135deg, #f44336, #ef5350)'
        }
    };
    const { label, color, icon, gradient } = statusMap[status] || { label: status, color: 'default', icon: null, gradient: '' };
    return (
        <Chip 
            label={label} 
            color={color} 
            size="small" 
            icon={icon}
            sx={{ 
                fontWeight: 700,
                fontSize: '0.75rem',
                height: 28,
                '& .MuiChip-icon': { color: 'inherit' },
                background: gradient,
                color: 'white',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'scale(1.05)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }
            }}
        />
    );
};

// Стилизованное поле формы
const StyledTextField = ({ name, label, placeholder, type, startIcon, value, onChange, ...props }) => {
    // Состояние `hovered` теперь будет жить ВНУТРИ каждого отдельного поля, а не в общем.
    const [hovered, setHovered] = useState(false);

    return (
        <TextField 
            fullWidth 
            name={name}
            label={label}
            placeholder={placeholder}
            type={type}
            value={value} // Используем пропс value
            onChange={onChange} // Используем пропс onChange
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            InputProps={{
                startAdornment: startIcon && (
                    <InputAdornment position="start">
                        {React.cloneElement(startIcon, { 
                            sx: { 
                                color: hovered ? '#1976d2' : 'action.active',
                                transition: 'color 0.3s ease'
                            } 
                        })}
                    </InputAdornment>
                ),
            }}
        sx={{
            '& .MuiOutlinedInput-root': {
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover fieldset': {
                    borderColor: '#1976d2',
                    boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                },
                '&.Mui-focused fieldset': {
                    borderColor: '#1976d2',
                    boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)',
                },
            },
            '& .MuiInputLabel-root': {
                transition: 'all 0.3s ease',
            },
            '& .MuiInputLabel-root.Mui-focused': {
                color: '#1976d2',
                fontWeight: 600,
            }
        }}
        {...props}
    />
    
);
};

export function MyUnitsPage() {
    const [myUnits, setMyUnits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [expandedUnitId, setExpandedUnitId] = useState(null);
    const [hoveredCard, setHoveredCard] = useState(null);
    const [hoveredField, setHoveredField] = useState('');

    // Состояния для формы
    const [formValues, setFormValues] = useState({
        address: '',
        apartmentNumber: '',
        personalAccount: '',
        confirmationCode: '',
        area: '',
        residentsCount: '1'
    });

    useEffect(() => {
        fetchMyUnits();
    }, []);

    const fetchMyUnits = async () => {
        try {
            setLoading(true);
            const response = await getMyUnits();
            setMyUnits(response.data);
        } catch (err) {
            setError('Не удалось загрузить список объектов.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormValues({ ...formValues, [e.target.name]: e.target.value });
    };

    const handleExpandClick = (unitId) => {
        setExpandedUnitId(expandedUnitId === unitId ? null : unitId);
    };

    const handleCopyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsSubmitting(true);
        
        try {
            const dataToSend = { 
                ...formValues, 
                area: parseFloat(formValues.area) || 0,
                residentsCount: parseInt(formValues.residentsCount, 10) || 1
            };
            const response = await requestNewUnit(dataToSend);
            setSuccess(response.data || 'Заявка успешно отправлена!');
            setFormValues({ address: '', apartmentNumber: '', personalAccount: '', confirmationCode: '', area: '', residentsCount: '1'  });
            fetchMyUnits();
        } catch (err) {
            if (err.response && err.response.data?.message?.includes('Duplicate entry')) {
                setError('Объект с таким лицевым счетом уже существует в системе.');
              } else {
                setError(err.response?.data?.message || 'Ошибка при отправке заявки.');
              }
        } finally {
            setIsSubmitting(false);
        }
    };

    const confirmedUnits = useMemo(() => 
        myUnits.filter(unit => unit.status === 'CONFIRMED'), 
    [myUnits]);

    const otherUnits = useMemo(() => 
        myUnits.filter(unit => unit.status === 'PENDING' || unit.status === 'REJECTED'), 
    [myUnits]);

    

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Заголовок с анимацией */}
            <Slide in direction="down" timeout={500}>
                <Box 
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 3, 
                        mb: 6,
                        p: 4,
                        borderRadius: 4,
                        background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(25, 118, 210, 0.03) 100%)',
                        border: '1px solid rgba(25, 118, 210, 0.15)',
                        boxShadow: '0 8px 32px rgba(25, 118, 210, 0.1)',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'all 0.3s ease',
                        cursor: 'default',
                        '&:hover': {
                            boxShadow: '0 12px 40px rgba(25, 118, 210, 0.15)',
                        }
                    }}
                >
                    <Box sx={{
                        position: 'absolute',
                        top: -20,
                        right: -20,
                        width: 120,
                        height: 120,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, transparent 70%)',
                        transition: 'all 0.5s ease',
                    }} />
                    
                    <Box sx={{
                        width: 70,
                        height: 70,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #1976d2, #2196f3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        flexShrink: 0,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            transform: 'scale(1.05) rotate(5deg)',
                            boxShadow: '0 8px 25px rgba(25, 118, 210, 0.4)',
                        }
                    }}>
                        <ApartmentIcon sx={{ fontSize: 32 }} />
                    </Box>
                    <Box sx={{ position: 'relative', zIndex: 1 }}>
                        <Typography variant="h4" fontWeight="bold" sx={{
                            background: 'linear-gradient(45deg, #1976d2, #2196f3)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            color: 'transparent',
                            mb: 1,
                            transition: 'all 0.3s ease',
                        }}>
                            Мои объекты
                        </Typography>
                        <Typography variant="h6" color="text.secondary" sx={{ opacity: 0.8 }}>
                            Управление вашими жилыми помещениями
                        </Typography>
                    </Box>
                </Box>
            </Slide>

            {/* Оповещения */}
            {error && (
                <Zoom in>
                    <Alert severity="error" onClose={() => setError('')} sx={{ 
                        mb: 3, 
                        borderRadius: 3,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            transform: 'scale(1.02)',
                            boxShadow: '0 4px 12px rgba(244, 67, 54, 0.2)'
                        }
                    }}>
                        {error}
                    </Alert>
                </Zoom>
            )}
            {success && (
                <Zoom in>
                    <Alert severity="success" onClose={() => setSuccess('')} sx={{ 
                        mb: 3, 
                        borderRadius: 3,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            transform: 'scale(1.02)',
                            boxShadow: '0 4px 12px rgba(76, 175, 80, 0.2)'
                        }
                    }}>
                        {success}
                    </Alert>
                </Zoom>
            )}

            {/* Форма для добавления нового объекта */}
            <Fade in timeout={800}>
                <Paper 
                    component="form" 
                    onSubmit={handleSubmit}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    sx={{ 
                        p: 4, 
                        borderRadius: 4, 
                        mb: 6,
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.98) 100%)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            boxShadow: '0 25px 70px rgba(0, 0, 0, 0.15)',
                        },
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '4px',
                            background: 'linear-gradient(90deg, #1976d2, #2196f3, #21cbf3)',
                            borderRadius: '4px 4px 0 0',
                            transition: 'all 0.3s ease',
                        },
                        '&:hover::before': {
                            background: 'linear-gradient(90deg, #1976d2, #2196f3, #21cbf3, #1976d2)',
                            backgroundSize: '200% 100%',
                            animation: 'shimmer 2s infinite linear',
                        }
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                        <AddHomeWorkIcon 
                            color="primary" 
                            sx={{ 
                                fontSize: 32,
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    transform: 'scale(1.1) rotate(5deg)',
                                }
                            }} 
                        />
                        <Typography variant="h5" fontWeight="bold">Добавить новый объект</Typography>
                    </Box>
                    
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                        Введите данные вашего жилого помещения. <strong>Код подтверждения</strong> можно найти в вашей бумажной квитанции или получить в управляющей компании.
                    </Typography>
                    
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                        <StyledTextField 
                                required 
                                name="address" 
                                label="Адрес" 
                                placeholder="ул. Ленина, д. 10"
                                startIcon={<LocationOnIcon />}
                                value={formValues.address}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <StyledTextField 
                                name="apartmentNumber" 
                                label="Номер квартиры (если есть)" 
                                placeholder="кв. 5"
                                startIcon={<NumbersIcon />}
                                value={formValues.apartmentNumber}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <StyledTextField 
                                required 
                                name="area" 
                                label="Площадь, м²" 
                                type="number"
                                startIcon={<SquareFootIcon />}
                                value={formValues.area}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <StyledTextField 
                                required 
                                name="personalAccount" 
                                label="Лицевой счет" 
                                startIcon={<AccountCircleIcon />}
                                value={formValues.personalAccount}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <StyledTextField 
                                required 
                                name="confirmationCode" 
                                label="Код подтверждения" 
                                startIcon={<VpnKeyIcon />}
                                value={formValues.confirmationCode}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                             <StyledTextField 
                                 required 
                                 name="residentsCount" 
                                 label="Кол-во проживающих" 
                                 type="number"
                                 startIcon={<PersonIcon />} // <-- Используем иконку PersonIcon
                                 value={formValues.residentsCount}
                                 onChange={handleChange}
                                 InputProps={{ inputProps: { min: 1 } }}
                             />
                        </Grid>
                    </Grid>
                    
                    <Button 
                        type="submit" 
                        variant="contained" 
                        startIcon={<AddHomeWorkIcon />} 
                        disabled={isSubmitting}
                        onMouseEnter={(e) => {
                            if (!isSubmitting) {
                                e.target.style.transform = 'translateY(-3px) scale(1.02)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!isSubmitting) {
                                e.target.style.transform = 'translateY(0) scale(1)';
                            }
                        }}
                        sx={{ 
                            mt: 3, 
                            px: 4,
                            py: 1.5,
                            borderRadius: 3,
                            fontSize: '1rem',
                            fontWeight: 600,
                            background: 'linear-gradient(135deg, #1976d2, #2196f3)',
                            boxShadow: '0 8px 25px rgba(25, 118, 210, 0.3)',
                            transition: 'all 0.3s ease',
                            minWidth: 200,
                            position: 'relative',
                            overflow: 'hidden',
                            '&:hover': {
                                boxShadow: '0 12px 35px rgba(25, 118, 210, 0.4)',
                                background: 'linear-gradient(135deg, #1565c0, #1976d2)',
                            },
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                top: 0,
                                left: '-100%',
                                width: '100%',
                                height: '100%',
                                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                                transition: 'left 0.5s ease',
                            },
                            '&:hover::before': {
                                left: '100%',
                            }
                        }}
                    >
                        {isSubmitting ? <CircularProgress size={24} /> : 'Отправить на проверку'}
                    </Button>
                </Paper>
            </Fade>

            {/* Подтвержденные объекты */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h5" fontWeight="bold" sx={{ 
                    mb: 2, 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 1,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                        transform: 'translateX(5px)',
                    }
                }}>
                    <CheckCircleIcon 
                        color="success" 
                        sx={{ 
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'scale(1.2)',
                            }
                        }} 
                    />
                    Подтвержденные объекты
                    <Chip 
                        label={confirmedUnits.length} 
                        size="small" 
                        color="success" 
                        variant="outlined"
                        sx={{ 
                            ml: 1, 
                            fontWeight: 600,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'scale(1.1)',
                            }
                        }}
                    />
                </Typography>
                
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                        <CircularProgress 
                            size={60} 
                            sx={{
                                '&:hover': {
                                    transform: 'scale(1.1)',
                                    transition: 'transform 0.3s ease'
                                }
                            }}
                        />
                    </Box>
                ) : confirmedUnits.length > 0 ? (
                    <Grid container spacing={3}>
                        {confirmedUnits.map((unit, index) => (
                            <Grid item xs={12} sm={6} lg={4} key={unit.id}>
                                <Slide in direction="up" timeout={500 + index * 100}>
                                    <Card 
                                        onMouseEnter={() => setHoveredCard(unit.id)}
                                        onMouseLeave={() => setHoveredCard(null)}
                                        sx={{ 
                                            display: 'flex', 
                                            flexDirection: 'column', 
                                            height: '100%',
                                            minHeight: 300,
                                            width: 540,
                                            borderRadius: 3,
                                            border: `1px solid ${alpha('#1976d2', hoveredCard === unit.id ? 0.2 : 0.1)}`,
                                            background: hoveredCard === unit.id 
                                                ? 'linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.95) 100%)'
                                                : 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.98) 100%)',
                                            backdropFilter: 'blur(10px)',
                                            boxShadow: hoveredCard === unit.id 
                                                ? '0 20px 50px rgba(0, 0, 0, 0.2)' 
                                                : '0 8px 24px rgba(0, 0, 0, 0.08)',
                                            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                            transform: hoveredCard === unit.id ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
                                            position: 'relative',
                                            overflow: 'hidden',
                                            cursor: 'pointer',
                                            '&::before': {
                                                content: '""',
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                right: 0,
                                                height: '3px',
                                                background: 'linear-gradient(90deg, #1976d2, #2196f3)',
                                                opacity: hoveredCard === unit.id ? 1 : 0.7,
                                                transition: 'all 0.3s ease',
                                                transform: hoveredCard === unit.id ? 'scaleX(1)' : 'scaleX(0.9)',
                                            },
                                            '&::after': {
                                                content: '""',
                                                position: 'absolute',
                                                bottom: 0,
                                                left: 0,
                                                right: 0,
                                                height: '1px',
                                                background: 'linear-gradient(90deg, transparent, rgba(25, 118, 210, 0.3), transparent)',
                                                opacity: hoveredCard === unit.id ? 1 : 0,
                                                transition: 'opacity 0.3s ease',
                                            }
                                        }}
                                    >
                                        <CardContent sx={{ p: 3, flexGrow: 1, position: 'relative', zIndex: 1 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Box sx={{
                                                        width: 50, 
                                                        height: 50, 
                                                        borderRadius: '50%',
                                                        background: hoveredCard === unit.id
                                                            ? 'linear-gradient(135deg, rgba(25, 118, 210, 0.2) 0%, rgba(25, 118, 210, 0.1) 100%)'
                                                            : 'linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(25, 118, 210, 0.05) 100%)',
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        justifyContent: 'center', 
                                                        color: '#1976d2',
                                                        transition: 'all 0.4s ease',
                                                        transform: hoveredCard === unit.id ? 'scale(1.1) rotate(5deg)' : 'scale(1) rotate(0)',
                                                        boxShadow: hoveredCard === unit.id 
                                                            ? '0 4px 15px rgba(25, 118, 210, 0.3)' 
                                                            : '0 2px 8px rgba(25, 118, 210, 0.1)',
                                                    }}>
                                                        <ApartmentIcon />
                                                    </Box>
                                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                                        <Typography 
                                                            variant="h6" 
                                                            component="div" 
                                                            fontWeight="600" 
                                                            sx={{ 
                                                                lineHeight: 1.2,
                                                                background: hoveredCard === unit.id 
                                                                    ? 'linear-gradient(45deg, #1976d2, #2196f3)'
                                                                    : 'none',
                                                                backgroundClip: hoveredCard === unit.id ? 'text' : 'none',
                                                                WebkitBackgroundClip: hoveredCard === unit.id ? 'text' : 'none',
                                                                color: hoveredCard === unit.id ? 'transparent' : 'text.primary',
                                                                transition: 'all 0.3s ease',
                                                            }}
                                                        >
                                                            {unit.address}
                                                        </Typography>
                                                        <Typography 
                                                            variant="body2" 
                                                            color="text.secondary" 
                                                            sx={{ 
                                                                mt: 0.5,
                                                                transition: 'all 0.3s ease',
                                                                opacity: hoveredCard === unit.id ? 0.9 : 0.7
                                                            }}
                                                        >
                                                            {unit.apartmentNumber || 'Частный дом'}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                                <UnitStatusChip status={unit.status} />
                                            </Box>

                                            {/* Лицевой счет с кнопкой копирования */}
                                            <Box 
                                                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                                                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                                sx={{ 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    gap: 1, 
                                                    mb: 2,
                                                    p: 1.5,
                                                    borderRadius: 2,
                                                    background: hoveredCard === unit.id
                                                        ? 'rgba(25, 118, 210, 0.08)'
                                                        : 'rgba(25, 118, 210, 0.03)',
                                                    border: `1px solid ${alpha('#1976d2', hoveredCard === unit.id ? 0.2 : 0.1)}`,
                                                    transition: 'all 0.3s ease',
                                                    cursor: 'default',
                                                }}
                                            >
                                                <AccountCircleIcon 
                                                    sx={{ 
                                                        fontSize: 18, 
                                                        color: 'text.secondary', 
                                                        opacity: 0.7,
                                                        transition: 'all 0.3s ease',
                                                    }} 
                                                />
                                                <Typography variant="body2" sx={{ flex: 1, fontSize: '0.85rem' }}>
                                                    {unit.personalAccount}
                                                </Typography>
                                                <Tooltip title="Скопировать лицевой счет">
                                                    <IconButton 
                                                        size="small" 
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleCopyToClipboard(unit.personalAccount);
                                                        }}
                                                        sx={{ 
                                                            opacity: 0.6,
                                                            transition: 'all 0.3s ease',
                                                            '&:hover': { 
                                                                opacity: 1, 
                                                                color: '#1976d2',
                                                                background: 'rgba(25, 118, 210, 0.1)',
                                                                transform: 'scale(1.1)',
                                                            }
                                                        }}
                                                    >
                                                        <ContentCopyIcon sx={{ fontSize: 16 }} />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>

                                            {/* Площадь */}
                                            {unit.area && (
                                                <Box 
                                                    sx={{ 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        gap: 1,
                                                        mb: 1,
                                                        transition: 'all 0.3s ease',
                                                        opacity: hoveredCard === unit.id ? 1 : 0.8
                                                    }}
                                                >
                                                    <SquareFootIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                                                    <Typography variant="body2">
                                                        Площадь: {unit.area} м²
                                                    </Typography>
                                                </Box>
                                            )}

                                            {unit.residentsCount && (
                                                <Box 
                                                    sx={{ 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        gap: 1,
                                                        mb: 1,
                                                        transition: 'all 0.3s ease',
                                                        opacity: hoveredCard === unit.id ? 1 : 0.8
                                                    }}
                                                >
                                                    <PersonIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                                                    <Typography variant="body2">
                                                        Количество жильцов: {unit.residentsCount} чел.
                                                    </Typography>
                                                </Box>
                                            )}
                                        </CardContent>

                                        <Collapse in={expandedUnitId === unit.id} timeout="auto" unmountOnExit>
                                            <CardContent sx={{ pt: 0, px: 3, position: 'relative', zIndex: 1 }}>
                                                <Divider sx={{ mb: 2 }} />
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                    <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                                    <Typography variant="caption" color="text.secondary">
                                                        Добавлен: {unit.createdAt ? new Date(unit.createdAt).toLocaleDateString('ru-RU') : 'Не указана'}
                                                    </Typography>
                                                </Box>
                                            </CardContent>
                                        </Collapse>
                                        
                                        <CardActions sx={{ p: '0 16px 16px', mt: 'auto', position: 'relative', zIndex: 1 }}>
                                            <Button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleExpandClick(unit.id);
                                                }}
                                                endIcon={
                                                    <ExpandMoreIcon sx={{
                                                        transform: expandedUnitId === unit.id ? 'rotate(180deg)' : 'none', 
                                                        transition: 'transform 0.3s ease'
                                                    }}/>
                                                }
                                                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(3px)'}
                                                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                                                sx={{ 
                                                    borderRadius: 2,
                                                    fontSize: '0.85rem',
                                                    fontWeight: 500,
                                                    color: '#1976d2',
                                                    transition: 'all 0.3s ease',
                                                    '&:hover': {
                                                        background: 'rgba(25, 118, 210, 0.04)',
                                                        transform: 'translateX(3px)',
                                                    }
                                                }}
                                            >
                                                {expandedUnitId === unit.id ? 'Скрыть детали' : 'Показать детали'}
                                            </Button>
                                        </CardActions>

                                        {/* Декоративный элемент при hover */}
                                        {hoveredCard === unit.id && (
                                            <Box sx={{
                                                position: 'absolute',
                                                top: '50%',
                                                left: '50%',
                                                width: '120%',
                                                height: '120%',
                                                background: 'radial-gradient(circle, rgba(25, 118, 210, 0.03) 0%, transparent 70%)',
                                                transform: 'translate(-50%, -50%)',
                                                transition: 'all 0.5s ease',
                                                zIndex: 0,
                                            }} />
                                        )}
                                    </Card>
                                </Slide>
                            </Grid>
                        ))}
                    </Grid>
                ) : !loading && (
                    <Fade in timeout={800}>
                        <Paper 
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                            sx={{ 
                                p: 6, 
                                textAlign: 'center', 
                                borderRadius: 4,
                                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.03) 0%, rgba(25, 118, 210, 0.01) 100%)',
                                border: '2px dashed rgba(25, 118, 210, 0.2)',
                                transition: 'all 0.3s ease',
                                cursor: 'default',
                                '&:hover': {
                                    borderColor: 'rgba(25, 118, 210, 0.4)',
                                    boxShadow: '0 8px 25px rgba(25, 118, 210, 0.1)',
                                }
                            }}
                        >
                            <ApartmentIcon 
                                sx={{ 
                                    fontSize: 64, 
                                    color: 'text.secondary', 
                                    mb: 2, 
                                    opacity: 0.5,
                                    transition: 'all 0.3s ease',
                                }} 
                            />
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                У вас пока нет подтвержденных объектов
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Добавьте свой первый объект недвижимости с помощью формы выше
                            </Typography>
                        </Paper>
                    </Fade>
                )
                            }
                            </Box>
            

            {/* История заявок */}
        {!loading && otherUnits.length > 0 && (
            <Fade in timeout={1200}>
                <Box sx={{ mt: 8 }}>
                    <Divider 
                        sx={{ 
                            my: 4,
                            '&::before, &::after': {
                                borderColor: 'rgba(0, 0, 0, 0.1)',
                            }
                        }}
                    >
                <Chip 
                    icon={<HistoryIcon />} 
                    label={`История заявок (${otherUnits.length})`} 
                    sx={{
                        fontSize: '1rem', 
                        p: 2, 
                        color: 'text.secondary', 
                        bgcolor: 'background.paper',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            transform: 'scale(1.05)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        }
                    }} 
                />
            </Divider>
            
            <Grid container spacing={3}>
                {otherUnits.map((unit, index) => (
                    <Grid item xs={12} sm={6} lg={4} key={unit.id}>
                        <Slide in direction="up" timeout={500 + index * 100}>
                            <Card 
                                onMouseEnter={() => setHoveredCard(unit.id)}
                                onMouseLeave={() => setHoveredCard(null)}
                                sx={{ 
                                    display: 'flex', 
                                    flexDirection: 'column', 
                                    height: '100%',
                                    minHeight: 300,
                                    maxWidth: 350,
                                    borderRadius: 3,
                                    border: `1px solid ${alpha('#666', hoveredCard === unit.id ? 0.2 : 0.08)}`,
                                    background: hoveredCard === unit.id 
                                        ? 'linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(250,250,250,0.95) 100%)'
                                        : 'linear-gradient(135deg, rgba(245,245,245,0.95) 0%, rgba(238,238,238,0.98) 100%)',
                                    backdropFilter: 'blur(10px)',
                                    boxShadow: hoveredCard === unit.id 
                                        ? '0 16px 40px rgba(0, 0, 0, 0.15)' 
                                        : '0 6px 20px rgba(0, 0, 0, 0.05)',
                                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                    transform: hoveredCard === unit.id ? 'translateY(-6px) scale(1.02)' : 'translateY(0) scale(1)',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    cursor: 'pointer',
                                    opacity: 0.9,
                                    '&::before': {
                                        content: '""',
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        height: '3px',
                                        background: unit.status === 'PENDING' 
                                            ? 'linear-gradient(90deg, #ff9800, #ffb74d)'
                                            : 'linear-gradient(90deg, #f44336, #ef5350)',
                                        opacity: hoveredCard === unit.id ? 1 : 0.7,
                                        transition: 'all 0.3s ease',
                                        transform: hoveredCard === unit.id ? 'scaleX(1)' : 'scaleX(0.9)',
                                    },
                                    '&::after': {
                                        content: '""',
                                        position: 'absolute',
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        height: '1px',
                                        background: 'linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.2), transparent)',
                                        opacity: hoveredCard === unit.id ? 1 : 0,
                                        transition: 'opacity 0.3s ease',
                                    }
                                }}
                            >
                                <CardContent sx={{ p: 3, flexGrow: 1, position: 'relative', zIndex: 1 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Box sx={{
                                                width: 50, 
                                                height: 50, 
                                                borderRadius: '50%',
                                                background: hoveredCard === unit.id
                                                    ? 'linear-gradient(135deg, rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.05) 100%)'
                                                    : 'linear-gradient(135deg, rgba(0, 0, 0, 0.05) 0%, rgba(0, 0, 0, 0.02) 100%)',
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center', 
                                                color: 'text.secondary',
                                                transition: 'all 0.4s ease',
                                                transform: hoveredCard === unit.id ? 'scale(1.1) rotate(5deg)' : 'scale(1) rotate(0)',
                                                boxShadow: hoveredCard === unit.id 
                                                    ? '0 4px 15px rgba(0, 0, 0, 0.2)' 
                                                    : '0 2px 8px rgba(0, 0, 0, 0.1)',
                                            }}>
                                                <ApartmentIcon />
                                            </Box>
                                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                                <Typography 
                                                    variant="h6" 
                                                    component="div" 
                                                    fontWeight="600" 
                                                    sx={{ 
                                                        lineHeight: 1.2,
                                                        background: hoveredCard === unit.id 
                                                            ? 'linear-gradient(45deg, #666, #999)'
                                                            : 'none',
                                                        backgroundClip: hoveredCard === unit.id ? 'text' : 'none',
                                                        WebkitBackgroundClip: hoveredCard === unit.id ? 'text' : 'none',
                                                        color: hoveredCard === unit.id ? 'transparent' : 'text.primary',
                                                        transition: 'all 0.3s ease',
                                                    }}
                                                >
                                                    {unit.address}
                                                </Typography>
                                                <Typography 
                                                    variant="body2" 
                                                    color="text.secondary" 
                                                    sx={{ 
                                                        mt: 0.5,
                                                        transition: 'all 0.3s ease',
                                                        opacity: hoveredCard === unit.id ? 0.9 : 0.7
                                                    }}
                                                >
                                                    {unit.apartmentNumber || 'Частный дом'}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <UnitStatusChip status={unit.status} />
                                    </Box>

                                    {/* Лицевой счет с кнопкой копирования */}
                                    <Box 
                                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                        sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 1, 
                                            mb: 2,
                                            p: 1.5,
                                            borderRadius: 2,
                                            background: hoveredCard === unit.id
                                                ? 'rgba(0, 0, 0, 0.05)'
                                                : 'rgba(0, 0, 0, 0.03)',
                                            border: `1px solid ${alpha('#666', hoveredCard === unit.id ? 0.15 : 0.08)}`,
                                            transition: 'all 0.3s ease',
                                            cursor: 'default',
                                        }}
                                    >
                                        <AccountCircleIcon 
                                            sx={{ 
                                                fontSize: 18, 
                                                color: 'text.secondary', 
                                                opacity: 0.7,
                                                transition: 'all 0.3s ease',
                                            }} 
                                        />
                                        <Typography variant="body2" sx={{ flex: 1, fontSize: '0.85rem' }}>
                                            {unit.personalAccount}
                                        </Typography>
                                        <Tooltip title="Скопировать лицевой счет">
                                            <IconButton 
                                                size="small" 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleCopyToClipboard(unit.personalAccount);
                                                }}
                                                sx={{ 
                                                    opacity: 0.6,
                                                    transition: 'all 0.3s ease',
                                                    '&:hover': { 
                                                        opacity: 1, 
                                                        color: '#1976d2',
                                                        background: 'rgba(25, 118, 210, 0.1)',
                                                        transform: 'scale(1.1)',
                                                    }
                                                }}
                                            >
                                                <ContentCopyIcon sx={{ fontSize: 16 }} />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>

                                    {/* Площадь */}
                                    {unit.area && (
                                        <Box 
                                            sx={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: 1,
                                                mb: 1,
                                                transition: 'all 0.3s ease',
                                                opacity: hoveredCard === unit.id ? 1 : 0.8
                                            }}
                                        >
                                            <SquareFootIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                                            <Typography variant="body2">
                                                Площадь: {unit.area} м²
                                            </Typography>
                                        </Box>
                                    )}
                                    {unit.residentsCount && (
                                                <Box 
                                                    sx={{ 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        gap: 1,
                                                        mb: 1,
                                                        transition: 'all 0.3s ease',
                                                        opacity: hoveredCard === unit.id ? 1 : 0.8
                                                    }}
                                                >
                                                    <PersonIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                                                    <Typography variant="body2">
                                                        Количество жильцов: {unit.residentsCount} чел.
                                                    </Typography>
                                                </Box>
                                            )}
                                </CardContent>

                                <Collapse in={expandedUnitId === unit.id} timeout="auto" unmountOnExit>
                                    <CardContent sx={{ pt: 0, px: 3, position: 'relative', zIndex: 1 }}>
                                        <Divider sx={{ mb: 2 }} />
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                            <VpnKeyIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                            <Typography variant="body2">
                                                <strong>Код подтверждения:</strong> {unit.confirmationCode}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                            <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                            <Typography variant="caption" color="text.secondary">
                                                Заявка от: {unit.createdAt ? new Date(unit.createdAt).toLocaleDateString('ru-RU') : 'Дата не указана'}
                                            </Typography>
                                        </Box>
                                        {unit.status === 'REJECTED' && (
                                            <Box sx={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: 1,
                                                mt: 1,
                                                p: 1,
                                                borderRadius: 1,
                                                background: 'rgba(244, 67, 54, 0.05)',
                                                border: '1px solid rgba(244, 67, 54, 0.1)'
                                            }}>
                                                <CancelIcon sx={{ fontSize: 16, color: 'error.main' }} />
                                                <Typography variant="caption" color="error.main">
                                                    Заявка была отклонена
                                                </Typography>
                                            </Box>
                                        )}
                                    </CardContent>
                                </Collapse>
                                
                                <CardActions sx={{ p: '0 16px 16px', mt: 'auto', position: 'relative', zIndex: 1 }}>
                                    <Button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleExpandClick(unit.id);
                                        }}
                                        endIcon={
                                            <ExpandMoreIcon sx={{
                                                transform: expandedUnitId === unit.id ? 'rotate(180deg)' : 'none', 
                                                transition: 'transform 0.3s ease'
                                            }}/>
                                        }
                                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(3px)'}
                                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                                        sx={{ 
                                            borderRadius: 2,
                                            fontSize: '0.85rem',
                                            fontWeight: 500,
                                            color: 'text.secondary',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                background: 'rgba(0, 0, 0, 0.04)',
                                                transform: 'translateX(3px)',
                                                color: '#1976d2',
                                            }
                                        }}
                                    >
                                        {expandedUnitId === unit.id ? 'Скрыть детали' : 'Показать детали'}
                                    </Button>
                                </CardActions>

                                {/* Декоративный элемент при hover */}
                                {hoveredCard === unit.id && (
                                    <Box sx={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        width: '120%',
                                        height: '120%',
                                        background: 'radial-gradient(circle, rgba(0, 0, 0, 0.02) 0%, transparent 70%)',
                                        transform: 'translate(-50%, -50%)',
                                        transition: 'all 0.5s ease',
                                        zIndex: 0,
                                    }} />
                                )}
                            </Card>
                        </Slide>
                    </Grid>
                ))}
            </Grid>
        </Box>
    </Fade>
)}

            {/* CSS анимация для shimmer эффекта */}
            <style jsx>{`
                @keyframes shimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }
            `}</style>
        </Container>
    );
}