import React, { useState, useEffect } from 'react';
import {
    Container, Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, IconButton, Tooltip, Button, CircularProgress, Alert, Snackbar,
    Dialog, DialogTitle, DialogContent, TextField, DialogActions, MenuItem, Card,
    Chip, Grid, InputAdornment, Avatar, alpha, useTheme, Stepper, Step, StepLabel,
    
} from '@mui/material';
import {
    Speed as SpeedIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Search as SearchIcon,
    FilterList as FilterIcon,
    QrCode2 as QrIcon,
    Home as HomeIcon,
    Build as BuildIcon,
    Event as EventIcon,
    CalendarToday as CalendarTodayIcon,
    CheckCircle as CheckCircleIcon,
    Close as CloseIcon,
    ArrowBack as ArrowBackIcon,
    ArrowForward as ArrowForwardIcon,
    Check as CheckIcon 
} from '@mui/icons-material';
import { getAllMeters, createMeter, deleteMeter, updateMeter } from '../../shared/api/meters';
import { getAllServiceTypes } from '../../shared/api/billing';
import { getAllUnits } from '../../shared/api/units';
import { useAuth } from '../../shared/hooks/useAuth';

const MeterCard = ({ meter, onDelete, onEdit }) => {
    const theme = useTheme();
    
    return (
        <Card 
            sx={{ 
                p: 2, 
                mb: 2, 
                border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: theme.shadows[4],
                    borderColor: alpha(theme.palette.primary.main, 0.3)
                }
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: theme.palette.primary.main }}>
                        <SpeedIcon />
                    </Avatar>
                    <Box>
                        <Typography variant="h6" fontWeight="bold">
                            {meter.serialNumber}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {meter.serviceTypeName}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                            <HomeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="body2">
                                {meter.unitAddress}
                                {meter.apartmentNumber && `, кв. ${meter.apartmentNumber}`}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
                
                <Box sx={{ display: 'flex', gap: 1 }}>
                    
                    <Tooltip title="Редактировать">
                        <IconButton size="small" onClick={onEdit}>
                            <EditIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Удалить">
                        <IconButton size="small" onClick={onDelete} color="error">
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>
        </Card>
    );
};

const MeterEditorModal = ({ open, onClose, onSave, services, units, editingMeter }) => {
    const [formData, setFormData] = useState({
        unitId: '',
        serviceTypeId: '',
        serialNumber: '',
        installationDate: new Date().toISOString().split('T')[0]
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});
    const [activeStep, setActiveStep] = useState(0);

    const steps = ['Основная информация', 'Дополнительные параметры'];

    useEffect(() => {
        if (open) {
            if (editingMeter) {
                setFormData({
                    unitId: editingMeter.unitId || '',
                    serviceTypeId: editingMeter.serviceTypeId || '',
                    serialNumber: editingMeter.serialNumber || '',
                    installationDate: editingMeter.installationDate?.split('T')[0] || new Date().toISOString().split('T')[0]
                });
            } else {
                setFormData({
                    unitId: '',
                    serviceTypeId: '',
                    serialNumber: '',
                    installationDate: new Date().toISOString().split('T')[0]
                });
            }
            setErrors({});
            setActiveStep(0);
        }
    }, [open, editingMeter]);

    const validateForm = () => {
        const newErrors = {};
        if (!formData.unitId) newErrors.unitId = 'Выберите объект недвижимости';
        if (!formData.serviceTypeId) newErrors.serviceTypeId = 'Выберите тип услуги';
        if (!formData.serialNumber.trim()) newErrors.serialNumber = 'Введите серийный номер';
        if (!formData.installationDate) newErrors.installationDate = 'Укажите дату установки';
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validateForm()) return;
        
        setIsSubmitting(true);
        try {
            if (editingMeter) {
                // Редактирование существующего счетчика
                await updateMeter(editingMeter.id, formData);
            } else {
                // Создание нового счетчика
                await createMeter(formData);
            }
            onSave();
            onClose();
        } catch (err) {
            setErrors({ submit: err.response?.data?.message || 'Ошибка при сохранении' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (field) => (event) => {
        setFormData(prev => ({
            ...prev,
            [field]: event.target.value
        }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleNext = () => {
        if (activeStep === 0) {
            // Валидируем только обязательные поля первого шага
            const stepErrors = {};
            if (!formData.unitId) stepErrors.unitId = 'Выберите объект недвижимости';
            if (!formData.serviceTypeId) stepErrors.serviceTypeId = 'Выберите тип услуги';
            
            if (Object.keys(stepErrors).length > 0) {
                setErrors(stepErrors);
                return;
            }
        }
        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <Box sx={{ py: 3 }}>
                        <Typography variant="h6" gutterBottom color="primary" fontWeight="600">
                            Основные параметры
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                            {editingMeter ? 'Обновите основные параметры счетчика' : 'Выберите объект и тип услуги для нового счетчика'}
                        </Typography>

                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <Card variant="outlined" sx={{ p: 2, borderColor: errors.unitId ? 'error.main' : 'divider' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, width: '300px' }}>
                                        <HomeIcon color="primary" sx={{ mr: 1 }} />
                                        <Typography variant="subtitle1" fontWeight="600">
                                            Объект недвижимости *
                                        </Typography>
                                    </Box>
                                    <TextField
                                        select
                                        value={formData.unitId}
                                        onChange={handleChange('unitId')}
                                        fullWidth
                                        error={!!errors.unitId}
                                        helperText={errors.unitId}
                                        variant="outlined"
                                        size="medium"
                                    >
                                        {units.map(u => (
                                            <MenuItem key={u.id} value={u.id}>
                                                <Box>
                                                    <Typography variant="body1" fontWeight="500">
                                                        {u.address}
                                                    </Typography>
                                                    {u.apartmentNumber && (
                                                        <Typography variant="body2" color="text.secondary">
                                                            Квартира {u.apartmentNumber}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Card>
                            </Grid>

                            <Grid item xs={12}>
                                <Card variant="outlined" sx={{ p: 2, borderColor: errors.serviceTypeId ? 'error.main' : 'divider' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, width: '300px' }}>
                                        <BuildIcon color="primary" sx={{ mr: 1 }} />
                                        <Typography variant="subtitle1" fontWeight="600">
                                            Тип услуги *
                                        </Typography>
                                    </Box>
                                    <TextField
                                        select
                                        value={formData.serviceTypeId}
                                        onChange={handleChange('serviceTypeId')}
                                        fullWidth
                                        error={!!errors.serviceTypeId}
                                        helperText={errors.serviceTypeId}
                                        variant="outlined"
                                        size="medium"
                                    >
                                        {services.map(s => (
                                            <MenuItem key={s.id} value={s.id}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Avatar sx={{ bgcolor: 'primary.light', width: 32, height: 32 }}>
                                                        <BuildIcon sx={{ fontSize: 18 }} />
                                                    </Avatar>
                                                    <Box>
                                                        <Typography variant="body1" fontWeight="500">
                                                            {s.name}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {s.description || 'Коммунальная услуга'}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Card>
                            </Grid>
                        </Grid>
                    </Box>
                );
            case 1:
                return (
                    <Box sx={{ py: 3 }}>
                        <Typography variant="h6" gutterBottom color="primary" fontWeight="600">
                            Детали счетчика
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                            {editingMeter ? 'Обновите детали счетчика' : 'Укажите серийный номер и дату установки прибора'}
                        </Typography>

                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <Card variant="outlined" sx={{ p: 2, borderColor: errors.serialNumber ? 'error.main' : 'divider' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, width: '300px' }}>
                                        <QrIcon color="primary" sx={{ mr: 1 }} />
                                        <Typography variant="subtitle1" fontWeight="600">
                                            Серийный номер *
                                        </Typography>
                                    </Box>
                                    <TextField
                                        label="Введите серийный номер"
                                        value={formData.serialNumber}
                                        onChange={handleChange('serialNumber')}
                                        fullWidth
                                        error={!!errors.serialNumber}
                                        helperText={errors.serialNumber || "Уникальный идентификатор прибора"}
                                        variant="outlined"
                                        size="medium"
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <SpeedIcon color="action" />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                </Card>
                            </Grid>

                            <Grid item xs={12}>
                                <Card variant="outlined" sx={{ p: 2, borderColor: errors.installationDate ? 'error.main' : 'divider' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, width: '300px' }}>
                                        <EventIcon color="primary" sx={{ mr: 1 }} />
                                        <Typography variant="subtitle1" fontWeight="600">
                                            Дата установки *
                                        </Typography>
                                    </Box>
                                    <TextField
                                        type="date"
                                        value={formData.installationDate}
                                        onChange={handleChange('installationDate')}
                                        fullWidth
                                        error={!!errors.installationDate}
                                        helperText={errors.installationDate || "Дата ввода прибора в эксплуатацию"}
                                        variant="outlined"
                                        size="medium"
                                        InputLabelProps={{ shrink: true }}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <CalendarTodayIcon color="action" />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                </Card>
                            </Grid>

                            <Grid item xs={12}>
                                <Card sx={{ 
                                    p: 2, 
                                    bgcolor: editingMeter ? 'info.light' : 'success.light', 
                                    border: 'none' 
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <CheckCircleIcon sx={{ color: editingMeter ? 'info.main' : 'success.main' }} />
                                        <Box>
                                            <Typography variant="body2" fontWeight="600" color={editingMeter ? 'info.dark' : 'success.dark'}>
                                                {editingMeter ? 'Готово к обновлению' : 'Готово к сохранению'}
                                            </Typography>
                                            <Typography variant="caption" color={editingMeter ? 'info.dark' : 'success.dark'}>
                                                {editingMeter ? 'Проверьте изменения перед обновлением' : 'Проверьте введенные данные перед сохранением'}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Card>
                            </Grid>
                        </Grid>
                    </Box>
                );
            default:
                return 'Неизвестный шаг';
        }
    };

    return (
        <Dialog 
            open={open} 
            onClose={onClose} 
            maxWidth="md" 
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    background: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
                    minHeight: '600px'
                }
            }}
        >
            <DialogTitle sx={{ 
                borderBottom: 1, 
                borderColor: 'divider', 
                pb: 3,
                background: editingMeter 
                    ? 'linear-gradient(135deg, #ffb347 0%, #ffcc33 100%)' 
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <Box sx={{ position: 'relative', zIndex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                        <Avatar sx={{ 
                            bgcolor: 'rgba(255,255,255,0.2)', 
                            width: 48, 
                            height: 48 
                        }}>
                            <SpeedIcon />
                        </Avatar>
                        <Box>
                            <Typography variant="h5" fontWeight="700">
                                {editingMeter ? 'Редактирование счетчика' : 'Новый счетчик'}
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                {editingMeter 
                                    ? 'Обновите информацию о приборе учета' 
                                    : 'Добавление нового прибора учета в систему'
                                }
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </DialogTitle>
            
            <Box sx={{ px: 1, py: 2 }}>
                <Stepper activeStep={activeStep} sx={{ px: 3 }}>
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>
            </Box>

            <DialogContent sx={{ 
                py: 0,
                minHeight: '400px',
                display: 'flex',
                flexDirection: 'column'
            }}>
                {errors.submit && (
                    <Alert 
                        severity="error" 
                        sx={{ 
                            mb: 3,
                            mx: 3,
                            mt: 2
                        }}
                    >
                        {errors.submit}
                    </Alert>
                )}
                
                {getStepContent(activeStep)}
            </DialogContent>
            
            <DialogActions sx={{ 
                p: 3, 
                borderTop: 1, 
                borderColor: 'divider',
                gap: 2
            }}>
                <Button 
                    onClick={onClose} 
                    variant="outlined"
                    size="large"
                    startIcon={<CloseIcon />}
                >
                    Отмена
                </Button>
                
                <Box sx={{ flex: 1 }} />
                
                {activeStep > 0 && (
                    <Button 
                        onClick={handleBack}
                        variant="outlined"
                        size="large"
                        startIcon={<ArrowBackIcon />}
                    >
                        Назад
                    </Button>
                )}
                
                {activeStep < steps.length - 1 ? (
                    <Button 
                        onClick={handleNext}
                        variant="contained"
                        size="large"
                        endIcon={<ArrowForwardIcon />}
                    >
                        Продолжить
                    </Button>
                ) : (
                    <Button 
                        onClick={handleSave} 
                        variant="contained" 
                        disabled={isSubmitting}
                        size="large"
                        startIcon={isSubmitting ? <CircularProgress size={20} /> : <CheckIcon />}
                        sx={{
                            minWidth: '140px',
                            background: editingMeter
                                ? 'linear-gradient(135deg, #ffb347 0%, #ffcc33 100%)'
                                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        }}
                    >
                        {isSubmitting 
                            ? 'Сохранение...' 
                            : (editingMeter ? 'Обновить' : 'Создать')
                        }
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};

export function AdminMetersPage() {
    const [meters, setMeters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [modalOpen, setModalOpen] = useState(false);
    const [editingMeter, setEditingMeter] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState('cards'); // 'cards' или 'table'
    
    const [services, setServices] = useState([]);
    const [units, setUnits] = useState([]);
    const { hasRole } = useAuth();
    const isEmployee = hasRole('ROLE_EMPLOYEE');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [metersRes, servicesRes, unitsRes] = await Promise.all([
                getAllMeters(),
                getAllServiceTypes(),
                getAllUnits()
            ]);
            setMeters(metersRes.data);
            setServices(servicesRes.data);
            setUnits(unitsRes.data);
        } catch (err) {
            setError('Не удалось загрузить данные.');
            showSnackbar('Ошибка при загрузке данных', 'error');
        } finally {
            setLoading(false);
        }
    };

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleDelete = async (meterId) => {
        if (window.confirm('Вы уверены, что хотите удалить этот счетчик? Все его показания также будут удалены.')) {
            try {
                await deleteMeter(meterId);
                showSnackbar('Счетчик успешно удален');
                fetchData();
            } catch (err) {
                showSnackbar('Ошибка при удалении счетчика', 'error');
            }
        }
    };

    const handleEdit = (meter) => {
        setEditingMeter(meter);
        setModalOpen(true);
    };

    const handleAddNew = () => {
        setEditingMeter(null);
        setModalOpen(true);
    };

    const filteredMeters = meters.filter(meter =>
        meter.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        meter.unitAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
        meter.serviceTypeName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <Container sx={{ py: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <CircularProgress />
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Заголовок и статистика */}
            <Card sx={{ p: 3, mb: 3, background: 'linear-gradient(45deg, #f5f7fa, #c3cfe2)' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h4" fontWeight="bold" color="primary">
                        Управление счетчиками
                    </Typography>
                    <Chip 
                        label={`Всего: ${meters.length}`} 
                        color="primary" 
                        variant="outlined"
                    />
                </Box>
                
                <Typography variant="body1" color="text.secondary">
                    Управление приборами учета и их настройками
                </Typography>
            </Card>

            {/* Панель управления */}
            <Card sx={{ p: 2, mb: 3 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={6}>
                        <TextField
                            placeholder="Поиск по серийному номеру, адресу или услуге..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            fullWidth
                            size="small"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Grid>
                    
                    <Grid item xs={12} md={6} sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                        <Button
                            variant={viewMode === 'table' ? 'contained' : 'outlined'}
                            onClick={() => setViewMode('table')}
                            startIcon={<FilterIcon />}
                        >
                            Таблица
                        </Button>
                        <Button
                            variant={viewMode === 'cards' ? 'contained' : 'outlined'}
                            onClick={() => setViewMode('cards')}
                            startIcon={<HomeIcon />}
                        >
                            Карточки
                        </Button>
                        {isEmployee && (
                        <Button 
                            variant="contained" 
                            startIcon={<AddIcon />} 
                            onClick={handleAddNew}
                            sx={{ minWidth: 180 }}
                        >
                            Добавить счетчик
                        </Button>
                          )}
                    </Grid>
                </Grid>
            </Card>

            {/* Контент */}
            {error ? (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            ) : filteredMeters.length === 0 ? (
                <Card sx={{ p: 4, textAlign: 'center' }}>
                    <SpeedIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                        Счетчики не найдены
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        {searchTerm ? 'Попробуйте изменить параметры поиска' : 'Добавьте первый счетчик'}
                    </Typography>
                    <Button variant="contained" onClick={handleAddNew}>
                        Добавить счетчик
                    </Button>
                </Card>
            ) : viewMode === 'cards' ? (
                // Представление карточками
                <Box>
                    {filteredMeters.map((meter) => (
                        <MeterCard
                            key={meter.id}
                            meter={meter}
                            onDelete={() => handleDelete(meter.id)}
                            onEdit={() => handleEdit(meter)}
                        />
                    ))}
                </Box>
            ) : (
                // Табличное представление
                <TableContainer component={Card}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Услуга</TableCell>
                                <TableCell>Адрес</TableCell>
                                <TableCell>Серийный номер</TableCell>
                                <TableCell>Дата установки</TableCell>
                                <TableCell align="right">Действия</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredMeters.map((meter) => (
                                <TableRow key={meter.id} hover>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <BuildIcon color="action" sx={{ fontSize: 20 }} />
                                            {meter.serviceTypeName}
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <HomeIcon color="action" sx={{ fontSize: 16 }} />
                                            {meter.unitAddress}
                                            {meter.apartmentNumber && `, кв. ${meter.apartmentNumber}`}
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={meter.serialNumber} size="small" variant="outlined" />
                                    </TableCell>
                                    <TableCell>
                                        {new Date(meter.installationDate).toLocaleDateString('ru-RU')}
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Редактировать">
                                            <IconButton onClick={() => handleEdit(meter)} size="small">
                                                <EditIcon />
                                            </IconButton>
                                        </Tooltip>
                                        {isEmployee && (
                                        <Tooltip title="Удалить">
                                            <IconButton onClick={() => handleDelete(meter.id)} color="error" size="small">
                                                <DeleteIcon />
                                            </IconButton>
                                        </Tooltip>
                                         )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {isEmployee && (
            <MeterEditorModal 
                open={modalOpen} 
                onClose={() => setModalOpen(false)}
                onSave={() => {
                    showSnackbar(editingMeter ? 'Счетчик обновлен!' : 'Счетчик успешно создан!');
                    fetchData();
                }}
                services={services}
                units={units}
                editingMeter={editingMeter}
            />
            )}
            {/* Уведомления */}
            <Snackbar 
                open={snackbar.open} 
                autoHideDuration={4000} 
                onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert 
                    severity={snackbar.severity} 
                    onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Container>
    );
}