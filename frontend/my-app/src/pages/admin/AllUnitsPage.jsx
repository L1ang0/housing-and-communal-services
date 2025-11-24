import React, { useState, useEffect, useMemo } from 'react';
import {
  Box, Container, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, Tooltip, Button, CircularProgress, Alert,
  Dialog, DialogTitle, DialogContent, TextField, DialogActions, Grid, Chip,
  InputAdornment, Menu, MenuItem, Avatar, Collapse, alpha, Fade, Slide, Zoom,
  Card, CardContent, Divider
} from '@mui/material';
import {
  Edit as EditIcon, Delete as DeleteIcon, AddHomeWork as AddHomeWorkIcon, 
  Apartment as ApartmentIcon, Person as PersonIcon,
  Search as SearchIcon, ExpandMore as ExpandMoreIcon, FilterList as FilterListIcon,
  ContentCopy as ContentCopyIcon, CalendarToday as CalendarTodayIcon,
  SquareFoot as SquareFootIcon, VpnKey as VpnKeyIcon
} from '@mui/icons-material';
import { useAuth } from '../../shared/hooks/useAuth';
import { getUsersWithUnits, adminDeleteUnit, adminCreateUnit, adminUpdateUnit } from '../../shared/api/admin';

// --- КОМПОНЕНТЫ ---

// Функция для красивого отображения статуса
const UnitStatusChip = ({ status }) => {
    const statusMap = {
        PENDING: { 
            label: 'На проверке', 
            color: 'warning',
            gradient: 'linear-gradient(135deg, #ff9800, #ffb74d)'
        },
        CONFIRMED: { 
            label: 'Подтвержден', 
            color: 'success',
            gradient: 'linear-gradient(135deg, #4caf50, #66bb6a)'
        },
        REJECTED: { 
            label: 'Отклонен', 
            color: 'error',
            gradient: 'linear-gradient(135deg, #f44336, #ef5350)'
        }
    };
    const { label, color, gradient } = statusMap[status] || { label: status, color: 'default', gradient: '' };
    return (
        <Chip 
            label={label} 
            color={color} 
            size="small" 
            sx={{ 
                fontWeight: 700,
                fontSize: '0.75rem',
                height: 28,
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

// Аватар пользователя с hover-эффектом
const UserAvatar = ({ user, size = 32 }) => {
    const [hovered, setHovered] = useState(false);
    
    return (
        <Tooltip title={`${user.fullName} (@${user.username})`}>
            <Box 
                sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 1,
                    transition: 'all 0.3s ease',
                    transform: hovered ? 'translateX(3px)' : 'translateX(0)',
                    cursor: 'pointer'
                }}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            >
                <Avatar 
                    sx={{ 
                        width: size, 
                        height: size,
                        bgcolor: 'primary.main',
                        fontSize: '0.8rem',
                        transition: 'all 0.3s ease',
                        transform: hovered ? 'scale(1.1)' : 'scale(1)',
                        boxShadow: hovered ? '0 4px 12px rgba(25, 118, 210, 0.3)' : 'none'
                    }}
                >
                    {user.fullName ? user.fullName.charAt(0).toUpperCase() : <PersonIcon />}
                </Avatar>
                <Box>
                    <Typography variant="body2" fontWeight="600" noWrap>
                        {user.fullName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                        @{user.username}
                    </Typography>
                </Box>
            </Box>
        </Tooltip>
    );
};

const StyledTextField = ({ name, label, type, required, value, onChange, ...props }) => {
    const [hovered, setHovered] = useState(false); // Внутреннее состояние для hover-эффекта
    
    return (
        <TextField
            required={required}
            fullWidth
            name={name}
            label={label}
            type={type}
            value={value} // Получаем значение из пропсов
            onChange={onChange} // Получаем обработчик из пропсов
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            sx={{
                '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    transition: 'all 0.3s ease',
                    '&:hover fieldset': { borderColor: '#1976d2', boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)' },
                    '&.Mui-focused fieldset': { borderColor: '#1976d2', boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)' },
                },
                '& .MuiInputLabel-root.Mui-focused': { color: '#1976d2', fontWeight: 600 }
            }}
            InputProps={{
                // ... (startAdornment, если он вам нужен, добавляется здесь)
            }}
            {...props}
        />
    );
};

// --- ШАГ 2: ОБНОВЛЕННОЕ МОДАЛЬНОЕ ОКНО ---
const UnitEditorModal = ({ open, onClose, users, unit, onSave }) => {
    const [values, setValues] = useState({ address: '', apartmentNumber: '', personalAccount: '', area: '', residentsCount: '1' });
    const [selectedUserId, setSelectedUserId] = useState('');
    const [error, setError] = useState('');
    const isEditing = !!unit;

    useEffect(() => {
        if (open) {
            if (isEditing && unit) {
                setValues({
                    address: unit.address || '',
                    apartmentNumber: unit.apartmentNumber || '',
                    personalAccount: unit.personalAccount || '',
                    area: unit.area || '',
                    residentsCount: unit.residentsCount || '1'
                });
                setSelectedUserId(unit.owner?.id || '');
            } else {
                // Сбрасываем значения при открытии для создания нового объекта
                setValues({ address: '', apartmentNumber: '', personalAccount: '', area: '', residentsCount: '1' });
                setSelectedUserId('');
            }
            setError('');
        }
    }, [unit, open]);

    const handleSave = async () => {
        if (!values.address || !values.personalAccount || !values.area || (!isEditing && !selectedUserId)) {
            setError('Поля "Адрес", "Лицевой счет", "Площадь" и "Пользователь" (при создании) обязательны.');
            return;
        }
        
        try {
            const dataToSend = { ...values, area: parseFloat(values.area) || 0, residentsCount: parseInt(values.residentsCount, 10) || 1 };
            if (isEditing) {
                await adminUpdateUnit(unit.id, dataToSend);
            } else {
                await adminCreateUnit(selectedUserId, dataToSend);
            }
            onSave(); // Вызываем fetchData() в родительском компоненте
            onClose(); // Закрываем модальное окно
        } catch (err) {
            setError(err.response?.data?.message || 'Ошибка при сохранении объекта.');
        }
    };

    const handleChange = (e) => {
        setValues({ ...values, [e.target.name]: e.target.value });
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4, background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.98) 100%)', backdropFilter: 'blur(10px)' } }}>
            <DialogTitle sx={{ background: 'linear-gradient(135deg, #1976d2, #2196f3)', color: 'white', borderRadius: '16px 16px 0 0' }}>
                {isEditing ? '✏️ Редактировать объект' : '🏠 Добавить новый объект'}
            </DialogTitle>
            <DialogContent sx={{ p: 3 }}>
                {error && <Zoom in><Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert></Zoom>}
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    {!isEditing && (
                        <Grid item xs={12}>
                            <TextField select required fullWidth label="Выберите пользователя" value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}>
                                {users.map(user => (<MenuItem key={user.id} value={user.id}><UserAvatar user={user} size={28} /></MenuItem>))}
                            </TextField>
                        </Grid>
                    )}
                    {/* --- ИСПОЛЬЗУЕМ ВЫНЕСЕННЫЙ КОМПОНЕНТ --- */}
                    <Grid item xs={12}><StyledTextField required name="address" label="Адрес" value={values.address} onChange={handleChange} /></Grid>
                    <Grid item xs={12}><StyledTextField name="apartmentNumber" label="Номер квартиры (если есть)" value={values.apartmentNumber} onChange={handleChange} /></Grid>
                    <Grid item xs={12}><StyledTextField required name="personalAccount" label="Лицевой счет" value={values.personalAccount} onChange={handleChange} /></Grid>
                    <Grid item xs={12}><StyledTextField required name="area" label="Площадь, м²" type="number" value={values.area} onChange={handleChange} /></Grid>
                    <Grid item xs={12}><StyledTextField required name="residentsCount" label="Кол-во проживающих" type="number" value={values.residentsCount} onChange={handleChange} InputProps={{ inputProps: { min: 1 } }}/></Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 3, gap: 1 }}>
                <Button onClick={onClose} sx={{ borderRadius: 3, px: 3, fontWeight: 600 }}>Отмена</Button>
                <Button onClick={handleSave} variant="contained" sx={{ borderRadius: 3, px: 3, fontWeight: 600, background: 'linear-gradient(135deg, #1976d2, #2196f3)', boxShadow: '0 4px 15px rgba(25, 118, 210, 0.3)', transition: 'all 0.3s ease', '&:hover': { boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)', transform: 'translateY(-1px)' } }}>
                    {isEditing ? '💾 Сохранить' : '➕ Добавить'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};


// --- ГЛАВНЫЙ КОМПОНЕНТ СТРАНИЦЫ ---
export function AllUnitsPage() {
    const { isAdmin } = useAuth();
    const [allUsers, setAllUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [hoveredRow, setHoveredRow] = useState(null);
    const [hoveredChip, setHoveredChip] = useState('');
    
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUnit, setEditingUnit] = useState(null);
    const [expandedUnitId, setExpandedUnitId] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getUsersWithUnits();
            setAllUsers(response.data);
        } catch (err) {
            setError('Не удалось загрузить данные пользователей и их объекты.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (unitId) => {
        if (window.confirm('Вы уверены, что хотите удалить этот объект? Это действие нельзя отменить.')) {
            try {
                await adminDeleteUnit(unitId);
                setSuccess('Объект успешно удален!');
                fetchData();
                setTimeout(() => setSuccess(''), 3000);
            } catch (err) {
                setError('Ошибка при удалении объекта.');
            }
        }
    };

    const handleCopyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
    };

    const handleOpenCreateModal = () => {
        setEditingUnit(null);
        setModalOpen(true);
    };

    const handleOpenEditModal = (unit) => {
        setEditingUnit(unit);
        setModalOpen(true);
    };

    const allUnits = useMemo(() => {
        return allUsers.flatMap(user => 
            (user.residentialUnits || []).map(unit => ({
                ...unit,
                owner: { id: user.id, fullName: user.fullName, username: user.username }
            }))
        );
    }, [allUsers]);

    const filteredUnits = useMemo(() => {
        return allUnits.filter(unit => {
            const statusMatch = statusFilter === 'ALL' || unit.status === statusFilter;
            const searchLower = searchTerm.toLowerCase();
            const searchMatch = 
                (unit.owner?.fullName?.toLowerCase() || '').includes(searchLower) ||
                (unit.owner?.username?.toLowerCase() || '').includes(searchLower) ||
                (unit.address?.toLowerCase() || '').includes(searchLower) ||
                (unit.personalAccount?.toLowerCase() || '').includes(searchLower);
            return statusMatch && searchMatch;
        });
    }, [allUnits, searchTerm, statusFilter]);

    const statusChips = [
        { key: 'ALL', label: `Все (${allUnits.length})`, color: 'primary' },
        { key: 'PENDING', label: `На проверке (${allUnits.filter(u => u.status === 'PENDING').length})`, color: 'warning' },
        { key: 'CONFIRMED', label: `Подтвержденные (${allUnits.filter(u => u.status === 'CONFIRMED').length})`, color: 'success' },
        { key: 'REJECTED', label: `Отклоненные (${allUnits.filter(u => u.status === 'REJECTED').length})`, color: 'error' },
    ];

    if (loading) {
        return (
            <Container maxWidth="xl" sx={{ py: 4, textAlign: 'center' }}>
                <CircularProgress 
                    size={60} 
                    sx={{
                        '&:hover': {
                            transform: 'scale(1.1)',
                            transition: 'transform 0.3s ease'
                        }
                    }}
                />
            </Container>
        );
    }

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            {/* Заголовок */}
            <Slide in direction="down" timeout={500}>
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    mb: 4,
                    p: 3,
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.05) 0%, rgba(25, 118, 210, 0.02) 100%)',
                    border: '1px solid rgba(25, 118, 210, 0.1)'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{
                            width: 60,
                            height: 60,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #1976d2, #2196f3)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'scale(1.05) rotate(5deg)',
                                boxShadow: '0 8px 25px rgba(25, 118, 210, 0.4)',
                            }
                        }}>
                            <ApartmentIcon sx={{ fontSize: 32 }} />
                        </Box>
                        <Box>
                            <Typography variant="h4" fontWeight="bold" sx={{
                                background: 'linear-gradient(45deg, #1976d2, #2196f3)',
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                color: 'transparent',
                                mb: 0.5
                            }}>
                                Управление объектами
                            </Typography>
                            <Typography variant="h6" color="text.secondary">
                                Всего объектов: {allUnits.length}
                            </Typography>
                        </Box>
                    </Box>
                    {isAdmin && (
                        <Button 
                            variant="contained" 
                            startIcon={<AddHomeWorkIcon />} 
                            onClick={handleOpenCreateModal}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                            sx={{
                                borderRadius: 3,
                                px: 3,
                                py: 1.2,
                                fontSize: '1rem',
                                fontWeight: 600,
                                background: 'linear-gradient(135deg, #1976d2, #2196f3)',
                                boxShadow: '0 8px 25px rgba(25, 118, 210, 0.3)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 12px 35px rgba(25, 118, 210, 0.4)',
                                }
                            }}
                        >
                            Добавить объект
                        </Button>
                    )}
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

            {/* Панель поиска и фильтров */}
            <Fade in timeout={800}>
                <Paper 
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    sx={{ 
                        p: 3, 
                        mb: 4, 
                        borderRadius: 4,
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.98) 100%)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        boxShadow: '0 15px 50px rgba(0, 0, 0, 0.1)',
                        transition: 'all 0.3s ease',
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '3px',
                            background: 'linear-gradient(90deg, #1976d2, #2196f3, #21cbf3)',
                            borderRadius: '4px 4px 0 0'
                        }
                    }}
                >
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <TextField 
                                fullWidth 
                                variant="outlined" 
                                size="medium"
                                placeholder="Поиск по адресу, владельцу, л/с..." 
                                value={searchTerm} 
                                onChange={e => setSearchTerm(e.target.value)}
                                InputProps={{ 
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon color="action" />
                                        </InputAdornment>
                                    ),
                                    sx: { borderRadius: 3 }
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 3,
                                        transition: 'all 0.3s ease',
                                        '&:hover fieldset': {
                                            borderColor: '#1976d2',
                                        },
                                    }
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} md={6} sx={{ display: 'flex', gap: 1, justifyContent: { md: 'flex-end', xs: 'flex-start' }, flexWrap: 'wrap' }}>
                            {statusChips.map(({ key, label, color }) => (
                                <Chip 
                                    key={key}
                                    label={label} 
                                    onClick={() => setStatusFilter(key)} 
                                    color={statusFilter === key ? color : 'default'}
                                    variant={statusFilter === key ? 'filled' : 'outlined'}
                                    onMouseEnter={() => setHoveredChip(key)}
                                    onMouseLeave={() => setHoveredChip('')}
                                    icon={statusFilter === key ? <FilterListIcon /> : undefined}
                                    sx={{
                                        fontWeight: 600,
                                        transition: 'all 0.3s ease',
                                        transform: hoveredChip === key ? 'scale(1.05)' : 'scale(1)',
                                        boxShadow: statusFilter === key ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
                                    }}
                                />
                            ))}
                        </Grid>
                    </Grid>
                </Paper>
            </Fade>

            {/* Таблица */}
            <TableContainer 
                component={Paper} 
                sx={{ 
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.98) 100%)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.3)',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                    overflow: 'hidden',
                    '&::-webkit-scrollbar': { width: 8, height: 8 },
                    '&::-webkit-scrollbar-track': { background: '#f1f1f1', borderRadius: 4 },
                    '&::-webkit-scrollbar-thumb': { background: '#c1c1c1', borderRadius: 4 },
                    '&::-webkit-scrollbar-thumb:hover': { background: '#a8a8a8' }
                }}
            >
                <Table>
                    <TableHead>
                        <TableRow sx={{ 
                            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(25, 118, 210, 0.05) 100%)',
                            '& th': { 
                                fontWeight: 700, 
                                fontSize: '0.9rem',
                                color: 'primary.main',
                                borderBottom: '2px solid rgba(25, 118, 210, 0.2)'
                            }
                        }}>
                            <TableCell sx={{ width: '5%', textAlign: 'center' }}>📋</TableCell>
                            <TableCell>Объект</TableCell>
                            <TableCell>Владелец</TableCell>
                            <TableCell>Лицевой счет</TableCell>
                            <TableCell>Статус</TableCell>
                            <TableCell align="right">Действия</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredUnits.length > 0 ? filteredUnits.map((unit, index) => (
                            <React.Fragment key={unit.id}>
                                <TableRow 
                                    hover
                                    onMouseEnter={() => setHoveredRow(unit.id)}
                                    onMouseLeave={() => setHoveredRow(null)}
                                    sx={{ 
                                        transition: 'all 0.3s ease',
                                        background: hoveredRow === unit.id 
                                            ? 'linear-gradient(135deg, rgba(25, 118, 210, 0.04) 0%, rgba(25, 118, 210, 0.02) 100%)'
                                            : 'transparent',
                                        '&:hover': {
                                            transform: 'scale(1.002)',
                                            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                                        }
                                    }}
                                >
                                    <TableCell sx={{ textAlign: 'center' }}>
                                        <Tooltip title={expandedUnitId === unit.id ? "Скрыть детали" : "Показать детали"}>
                                            <IconButton 
                                                size="small" 
                                                onClick={() => setExpandedUnitId(expandedUnitId === unit.id ? null : unit.id)}
                                                sx={{
                                                    transition: 'all 0.3s ease',
                                                    transform: expandedUnitId === unit.id ? 'rotate(180deg)' : 'rotate(0)',
                                                    background: expandedUnitId === unit.id 
                                                        ? 'rgba(25, 118, 210, 0.1)' 
                                                        : 'transparent',
                                                    '&:hover': {
                                                        background: 'rgba(25, 118, 210, 0.2)',
                                                        transform: expandedUnitId === unit.id ? 'rotate(180deg) scale(1.1)' : 'scale(1.1)'
                                                    }
                                                }}
                                            >
                                                <ExpandMoreIcon />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <ApartmentIcon 
                                                sx={{ 
                                                    fontSize: 20, 
                                                    color: 'primary.main',
                                                    opacity: 0.8
                                                }} 
                                            />
                                            <Box>
                                                <Typography fontWeight="600">
                                                    {unit.address}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {unit.apartmentNumber || 'Частный дом'}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <UserAvatar user={unit.owner} />
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="body2" fontFamily="monospace">
                                                {unit.personalAccount}
                                            </Typography>
                                            <Tooltip title="Скопировать">
                                                <IconButton 
                                                    size="small"
                                                    onClick={() => handleCopyToClipboard(unit.personalAccount)}
                                                    sx={{ 
                                                        opacity: 0.6,
                                                        transition: 'all 0.2s ease',
                                                        '&:hover': { 
                                                            opacity: 1, 
                                                            color: 'primary.main',
                                                            transform: 'scale(1.1)'
                                                        }
                                                    }}
                                                >
                                                    <ContentCopyIcon sx={{ fontSize: 16 }} />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <UnitStatusChip status={unit.status} />
                                    </TableCell>
                                    <TableCell align="right">
                                        {isAdmin && (
                                            <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                                                <Tooltip title="Редактировать">
                                                    <IconButton 
                                                        size="small" 
                                                        onClick={() => handleOpenEditModal(unit)}
                                                        sx={{
                                                            transition: 'all 0.3s ease',
                                                            '&:hover': {
                                                                background: 'rgba(25, 118, 210, 0.1)',
                                                                transform: 'scale(1.1)',
                                                                color: 'primary.main'
                                                            }
                                                        }}
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Удалить">
                                                    <IconButton 
                                                        size="small" 
                                                        onClick={() => handleDelete(unit.id)}
                                                        sx={{
                                                            transition: 'all 0.3s ease',
                                                            '&:hover': {
                                                                background: 'rgba(244, 67, 54, 0.1)',
                                                                transform: 'scale(1.1)',
                                                                color: 'error.main'
                                                            }
                                                        }}
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        )}
                                    </TableCell>
                                </TableRow>
                                
                                {/* Детали объекта */}
                                <TableRow>
                                    <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                                        <Collapse in={expandedUnitId === unit.id} timeout="auto" unmountOnExit>
                                            <Box sx={{ 
                                                margin: 2, 
                                                p: 3, 
                                                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.03) 0%, rgba(25, 118, 210, 0.01) 100%)',
                                                borderRadius: 3,
                                                border: '1px solid rgba(25, 118, 210, 0.1)'
                                            }}>
                                                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    📋 Детали объекта
                                                </Typography>
                                                <Grid container spacing={3}>
                                                    <Grid item xs={12} md={6}>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                                            <SquareFootIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                                                            <Typography><strong>Площадь:</strong> {unit.area || 'Не указана'} м²</Typography>
                                                        </Box>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <PersonIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                                                            <Typography><strong>Количество жильцов:</strong> {unit.residentsCount || 'Не указано'}</Typography>
                                                        </Box>
                                                    </Grid>
                                                    <Grid item xs={12} md={6}>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                                                            <CalendarTodayIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                                                            <Typography variant="body2" color="text.secondary">
                                                                <strong>Создано:</strong> {unit.createdAt ? new Date(unit.createdAt).toLocaleString('ru-RU') : 'Дата не указана'}
                                                            </Typography>
                                                        </Box>
                                                        
                                                        {unit.status === 'PENDING' && (
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                <VpnKeyIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                                                                <Typography><strong>Код подтверждения:</strong> {unit.confirmationCode || 'Не указан'}</Typography>
                                                            </Box>
                                                        )}
                                                        {unit.updatedAt && unit.updatedAt !== unit.createdAt && (
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                                                <CalendarTodayIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                                                                <Typography variant="body2" color="text.secondary">
                                                                    <strong>Обновлено:</strong> {new Date(unit.updatedAt).toLocaleString('ru-RU')}
                                                                </Typography>
                                                            </Box>
                                                        )}
                                                    </Grid>
                                                </Grid>
                                            </Box>
                                        </Collapse>
                                    </TableCell>
                                </TableRow>
                            </React.Fragment>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ p: 4 }}>
                                    <Box sx={{ textAlign: 'center', py: 4 }}>
                                        <ApartmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
                                        <Typography variant="h6" color="text.secondary" gutterBottom>
                                            Объекты не найдены
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Попробуйте изменить параметры поиска или фильтры
                                        </Typography>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            
            <UnitEditorModal 
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                users={allUsers}
                unit={editingUnit}
                onSave={fetchData}
            />
        </Container>
    );
}