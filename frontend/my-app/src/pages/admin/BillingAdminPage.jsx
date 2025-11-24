// Путь: src/pages/admin/BillingAdminPage.jsx
import React, { useState, useEffect } from 'react';
import {
    Container, Box, Typography, Grid, Paper, TextField, Button,
    List, ListItem, ListItemText, Divider, CircularProgress, Alert,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Dialog, DialogTitle, DialogContent, DialogActions, IconButton, ListItemSecondaryAction, Tooltip,
    Snackbar, Autocomplete, Select, MenuItem, FormControl, InputLabel,
    Card, CardContent, Fade, Slide, Zoom, alpha
} from '@mui/material';
import { 
    Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, 
    ManageAccounts as ManageAccountsIcon, ReceiptLong as ReceiptLongIcon,
    PriceChange as PriceChangeIcon, TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import { 
    getAllServiceTypes, createServiceType, getTariffsByServiceId, createTariff, 
    updateServiceType, deleteServiceType, updateTariff, deleteTariff, generateMonthlyInvoices
} from '../../shared/api/billing';
import { keyframes } from '@emotion/react';

// Анимация появления
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.02); }
  100% { transform: scale(1); }
`;

const UNIT_SUGGESTIONS = ['кв. м', 'куб. м', 'чел.', 'кВт·ч', 'Гкал', 'услуга', 'шт.'];

const ConfirmationDialog = ({ open, onClose, onConfirm, title, children }) => (
    <Dialog 
        open={open} 
        onClose={onClose}
        PaperProps={{
            sx: {
                borderRadius: 3,
                background: 'linear-gradient(145deg, #f5f7fa 0%, #ffffff 100%)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
            }
        }}
    >
        <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            fontWeight: 'bold'
        }}>
            {title}
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
            <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                {children}
            </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
            <Button 
                onClick={onClose} 
                variant="outlined"
                sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: '600',
                    px: 3
                }}
            >
                Отмена
            </Button>
            <Button 
                onClick={onConfirm} 
                color="error"
                variant="contained"
                sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: '600',
                    px: 3,
                    boxShadow: '0 4px 14px rgba(244, 67, 54, 0.3)',
                    '&:hover': {
                        boxShadow: '0 6px 20px rgba(244, 67, 54, 0.4)',
                        transform: 'translateY(-1px)'
                    },
                    transition: 'all 0.3s ease'
                }}
            >
                Подтвердить
            </Button>
        </DialogActions>
    </Dialog>
);

const ServiceTypeManager = ({ services, onServiceAdded, onServiceUpdated, onServiceDeleted, loading, error }) => {
    const [name, setName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault(); 
        if (!name.trim()) return;
        
        setIsSubmitting(true);
        try {
            await onServiceAdded({ name });
            setName('');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Fade in timeout={800}>
            <Paper 
                elevation={0}
                sx={{ 
                    p: 4, 
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)',
                    border: '1px solid',
                    borderColor: 'divider',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
                    animation: `${fadeIn} 0.6s ease-out`,
                    minWidth: '1100px',
                    '&:hover': {
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                        transform: 'translateY(-2px)',
                        transition: 'all 0.3s ease'
                    },
                    transition: 'all 0.3s ease'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Box
                        sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            borderRadius: 3,
                            p: 1.5,
                            mr: 2,
                            boxShadow: '0 4px 14px rgba(102, 126, 234, 0.3)'
                        }}
                    >
                        <ManageAccountsIcon sx={{ color: 'white', fontSize: 28 }} />
                    </Box>
                    <Typography variant="h5" fontWeight="700" color="text.primary">
                        Управление услугами
                    </Typography>
                </Box>

                <Box 
                    component="form" 
                    onSubmit={handleSubmit} 
                    sx={{ 
                        display: 'flex', 
                        gap: 2, 
                        mb: 3,
                        animation: `${fadeIn} 0.8s ease-out`
                    }}
                >
                    <TextField 
                        size="medium"
                        label="Название новой услуги"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                '&:hover fieldset': {
                                    borderColor: 'primary.main',
                                },
                            }
                        }}
                    />
                    <Button 
                        type="submit" 
                        variant="contained" 
                        startIcon={<AddIcon />}
                        disabled={isSubmitting}
                        sx={{
                            borderRadius: 2,
                            px: 4,
                            textTransform: 'none',
                            fontWeight: '600',
                            fontSize: '1rem',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            boxShadow: '0 4px 14px rgba(102, 126, 234, 0.3)',
                            '&:hover': {
                                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                                transform: 'translateY(-1px)'
                            },
                            transition: 'all 0.3s ease',
                            minWidth: '140px'
                        }}
                    >
                        {isSubmitting ? <CircularProgress size={24} /> : 'Добавить'}
                    </Button>
                </Box>

                <Divider sx={{ my: 3, opacity: 0.5 }} />

                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress 
                            size={40}
                            sx={{
                                color: 'primary.main'
                            }}
                        />
                    </Box>
                )}
                
                {error && (
                    <Alert 
                        severity="error" 
                        sx={{ 
                            borderRadius: 2,
                            mb: 2,
                            animation: `${fadeIn} 0.5s ease`
                        }}
                    >
                        {error}
                    </Alert>
                )}

                <List sx={{ mt: 2 }}>
                    {services.length > 0 ? services.map((service, index) => (
                        <Slide in timeout={800} key={service.id} style={{ transitionDelay: `${index * 100}ms` }}>
                            <ListItem 
                                divider 
                                sx={{ 
                                    borderRadius: 2,
                                    mb: 1,
                                    px: 2,
                                    py: 1.5,
                                    '&:hover': { 
                                        bgcolor: alpha('#667eea', 0.04),
                                        transform: 'translateX(4px)',
                                        boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
                                    },
                                    transition: 'all 0.3s ease',
                                    border: '1px solid transparent',
                                    '&:hover::before': {
                                        content: '""',
                                        position: 'absolute',
                                        left: 0,
                                        top: 0,
                                        bottom: 0,
                                        width: 4,
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        borderRadius: '4px 0 0 4px'
                                    }
                                }}
                            >
                                <ListItemText 
                                    primary={
                                        <Typography fontWeight="600" color="text.primary">
                                            {service.name}
                                        </Typography>
                                    } 
                                    secondary={
                                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                            ID: {service.id}
                                        </Typography>
                                    } 
                                />
                                <ListItemSecondaryAction>
                                    <Tooltip title="Редактировать" arrow>
                                        <IconButton 
                                            edge="end" 
                                            onClick={() => onServiceUpdated(service)}
                                            sx={{
                                                color: 'primary.main',
                                                mr: 1,
                                                '&:hover': {
                                                    backgroundColor: alpha('#667eea', 0.1),
                                                    transform: 'scale(1.1)'
                                                },
                                                transition: 'all 0.2s ease'
                                            }}
                                        >
                                            <EditIcon fontSize="small"/>
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Удалить" arrow>
                                        <IconButton 
                                            edge="end" 
                                            onClick={() => onServiceDeleted(service)}
                                            sx={{
                                                color: 'error.main',
                                                '&:hover': {
                                                    backgroundColor: alpha('#f44336', 0.1),
                                                    transform: 'scale(1.1)',
                                                    animation: `${pulse} 0.6s ease`
                                                },
                                                transition: 'all 0.2s ease'
                                            }}
                                        >
                                            <DeleteIcon fontSize="small"/>
                                        </IconButton>
                                    </Tooltip>
                                </ListItemSecondaryAction>
                            </ListItem>
                        </Slide>
                    )) : (!loading && (
                        <Box sx={{ textAlign: 'center', py: 4 }}>
                            <PriceChangeIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2, opacity: 0.5 }} />
                            <Typography color="text.secondary" variant="h6">
                                Список услуг пуст
                            </Typography>
                            <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                                Добавьте первую услугу, чтобы начать работу
                            </Typography>
                        </Box>
                    ))}
                </List>
            </Paper>
        </Fade>
    );
};

const TariffManager = ({ services, onTariffUpdated, onTariffDeleted, showSnackbar, refreshKey }) => {
    const [selectedService, setSelectedService] = useState('');
    const [tariffs, setTariffs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [price, setPrice] = useState('');
    const [unit, setUnit] = useState(UNIT_SUGGESTIONS[0]);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (selectedService) fetchTariffs(selectedService);
        else setTariffs([]);
    }, [selectedService, refreshKey]);

    const fetchTariffs = async (serviceId) => {
        setLoading(true);
        try {
            const response = await getTariffsByServiceId(serviceId);
            setTariffs(response.data);
        } catch (err) { 
            showSnackbar('Не удалось загрузить тарифы.', 'error'); 
        } finally { 
            setLoading(false); 
        }
    };
    
    const handleAddTariff = async (e) => {
        e.preventDefault();
        if(!price || !unit || !date || !selectedService) return;
        
        setIsSubmitting(true);
        const tariffData = { 
            serviceTypeId: selectedService, 
            price: parseFloat(price), 
            unitOfMeasurement: unit, 
            effectiveDate: date 
        };
        
        try {
            await createTariff(tariffData);
            showSnackbar('Тариф успешно добавлен!', 'success');
            setPrice('');
            fetchTariffs(selectedService);
        } catch (err) { 
            showSnackbar('Ошибка при добавлении тарифа.', 'error'); 
        } finally {
            setIsSubmitting(false);
        }
    };

    const selectedServiceName = services.find(s => s.id === selectedService)?.name;

    return (
        <Fade in timeout={1000}>
            <Paper 
                elevation={0}
                sx={{ 
                    p: 4, 
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)',
                    border: '1px solid',
                    borderColor: 'divider',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
                    animation: `${fadeIn} 0.8s ease-out`,
                    minWidth: '1100px',
                    '&:hover': {
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                        transform: 'translateY(-2px)',
                        transition: 'all 0.3s ease'
                    },
                    transition: 'all 0.3s ease'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Box
                        sx={{
                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                            borderRadius: 3,
                            p: 1.5,
                            mr: 2,
                            boxShadow: '0 4px 14px rgba(240, 147, 251, 0.3)'
                        }}
                    >
                        <ReceiptLongIcon sx={{ color: 'white', fontSize: 28 }} />
                    </Box>
                    <Typography variant="h5" fontWeight="700" color="text.primary">
                        Управление тарифами
                    </Typography>
                </Box>

                <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel sx={{ fontWeight: '600' }}>Выберите услугу</InputLabel>
                    <Select 
                        value={selectedService} 
                        label="Выберите услугу" 
                        onChange={(e) => setSelectedService(e.target.value)}
                        sx={{
                            borderRadius: 2,
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                '&:hover fieldset': {
                                    borderColor: 'primary.main',
                                },
                            }
                        }}
                    >
                        {services.map(s => (
                            <MenuItem key={s.id} value={s.id} sx={{ fontWeight: '500' }}>
                                {s.name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                {selectedService && (
                    <>
                        <Card 
                            sx={{ 
                                mb: 3, 
                                borderRadius: 3,
                                background: 'linear-gradient(135deg, #f8f9ff 0%, #f0f2ff 100%)',
                                border: '1px solid',
                                borderColor: 'divider',
                                boxShadow: '0 2px 16px rgba(0,0,0,0.05)'
                            }}
                        >
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="h6" fontWeight="600" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                    <TrendingUpIcon sx={{ mr: 1, color: 'success.main' }} />
                                    Новый тариф для {selectedServiceName}
                                </Typography>
                                
                                <Box component="form" onSubmit={handleAddTariff} 
                                    sx={{ 
                                        display: 'grid', 
                                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr auto' }, 
                                        gap: 2, 
                                        alignItems: 'end'
                                    }}
                                >
                                    <TextField 
                                        size="small" 
                                        label="Цена, Br" 
                                        type="number" 
                                        value={price} 
                                        onChange={e => setPrice(e.target.value)} 
                                        required 
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2,
                                            }
                                        }}
                                    />
                                    <Autocomplete 
                                        freeSolo 
                                        options={UNIT_SUGGESTIONS} 
                                        value={unit} 
                                        onChange={(event, newValue) => setUnit(newValue || '')}
                                        renderInput={(params) => (
                                            <TextField 
                                                {...params} 
                                                label="Ед. изм." 
                                                size="small" 
                                                required 
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2,
                                                    }
                                                }}
                                            />
                                        )}
                                    />
                                    <TextField 
                                        size="small" 
                                        label="Действует с" 
                                        type="date" 
                                        value={date} 
                                        onChange={e => setDate(e.target.value)} 
                                        InputLabelProps={{ shrink: true }} 
                                        required
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2,
                                            }
                                        }}
                                    />
                                    <Button 
                                        type="submit" 
                                        variant="contained"
                                        disabled={isSubmitting}
                                        sx={{
                                            borderRadius: 2,
                                            px: 3,
                                            textTransform: 'none',
                                            fontWeight: '600',
                                            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                                            boxShadow: '0 4px 14px rgba(79, 172, 254, 0.3)',
                                            '&:hover': {
                                                boxShadow: '0 6px 20px rgba(79, 172, 254, 0.4)',
                                                transform: 'translateY(-1px)'
                                            },
                                            transition: 'all 0.3s ease',
                                            minHeight: '40px'
                                        }}
                                    >
                                        {isSubmitting ? <CircularProgress size={20} /> : 'Добавить'}
                                    </Button>
                                </Box>
                            </CardContent>
                        </Card>

                        <Divider sx={{ my: 3, opacity: 0.5 }} />

                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                <CircularProgress 
                                    size={40}
                                    sx={{ color: 'primary.main' }}
                                />
                            </Box>
                        ) : (
                            <TableContainer 
                                component={Paper}
                                elevation={0}
                                sx={{
                                    borderRadius: 3,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    background: 'transparent'
                                }}
                            >
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ 
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                                        }}>
                                            <TableCell sx={{ color: 'white', fontWeight: '600', fontSize: '0.95rem' }}>
                                                Цена
                                            </TableCell>
                                            <TableCell sx={{ color: 'white', fontWeight: '600', fontSize: '0.95rem' }}>
                                                Ед. изм.
                                            </TableCell>
                                            <TableCell sx={{ color: 'white', fontWeight: '600', fontSize: '0.95rem' }}>
                                                Действует с
                                            </TableCell>
                                            <TableCell align="right" sx={{ color: 'white', fontWeight: '600', fontSize: '0.95rem' }}>
                                                Действия
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {tariffs.length > 0 ? tariffs.map((tariff, index) => (
                                            <Zoom in timeout={600} style={{ transitionDelay: `${index * 100}ms` }} key={tariff.id}>
                                                <TableRow 
                                                    hover 
                                                    sx={{ 
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            backgroundColor: alpha('#667eea', 0.04),
                                                            transform: 'scale(1.01)'
                                                        },
                                                        '&:last-child td, &:last-child th': { border: 0 }
                                                    }}
                                                >
                                                    <TableCell sx={{ fontWeight: '600', color: 'success.main', fontSize: '1rem' }}>
                                                        {tariff.price} Br
                                                    </TableCell>
                                                    <TableCell sx={{ fontWeight: '500' }}>
                                                        {tariff.unitOfMeasurement}
                                                    </TableCell>
                                                    <TableCell sx={{ color: 'text.secondary' }}>
                                                        {new Date(tariff.effectiveDate).toLocaleDateString('ru-RU')}
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <Tooltip title="Редактировать" arrow>
                                                            <IconButton 
                                                                size="small" 
                                                                onClick={() => onTariffUpdated(tariff)}
                                                                sx={{
                                                                    color: 'primary.main',
                                                                    mr: 1,
                                                                    '&:hover': {
                                                                        backgroundColor: alpha('#667eea', 0.1),
                                                                        transform: 'scale(1.1)'
                                                                    },
                                                                    transition: 'all 0.2s ease'
                                                                }}
                                                            >
                                                                <EditIcon fontSize="small"/>
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Удалить" arrow>
                                                            <IconButton 
                                                                size="small" 
                                                                onClick={() => onTariffDeleted(tariff)}
                                                                sx={{
                                                                    color: 'error.main',
                                                                    '&:hover': {
                                                                        backgroundColor: alpha('#f44336', 0.1),
                                                                        transform: 'scale(1.1)'
                                                                    },
                                                                    transition: 'all 0.2s ease'
                                                                }}
                                                            >
                                                                <DeleteIcon fontSize="small"/>
                                                            </IconButton>
                                                        </Tooltip>
                                                    </TableCell>
                                                </TableRow>
                                            </Zoom>
                                        )) : (
                                            <TableRow>
                                                <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                                                    <Box sx={{ textAlign: 'center' }}>
                                                        <PriceChangeIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2, opacity: 0.5 }} />
                                                        <Typography color="text.secondary" variant="h6" gutterBottom>
                                                            Тарифы не найдены
                                                        </Typography>
                                                        <Typography color="text.secondary" variant="body2">
                                                            Добавьте первый тариф для этой услуги
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </>
                )}
            </Paper>
        </Fade>
    );
};

// --- КОМПОНЕНТ 2: Вставьте этот новый компонент прямо в файл, перед главным компонентом `BillingAdminPage` ---
const InvoiceGenerator = ({ showSnackbar }) => {
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const response = await generateMonthlyInvoices();
            showSnackbar(response.data.message || 'Квитанции успешно сгенерированы!', 'success');
        } catch (err) {
            showSnackbar('Произошла ошибка при генерации квитанций.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mt: 4 }}>
            <Typography variant="h6" gutterBottom>Генерация счетов</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Нажмите кнопку, чтобы запустить процесс создания квитанций за предыдущий месяц для всех лицевых счетов в системе. Этот процесс может занять некоторое время.
            </Typography>
            <Box>
                <Button 
                    variant="contained" 
                    color="secondary"
                    onClick={handleGenerate}
                    disabled={loading}
                    sx={{ minWidth: 280 }}
                >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Сгенерировать квитанции за месяц'}
                </Button>
            </Box>
        </Paper>
    );
};


export function BillingAdminPage() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState({ open: false, type: '', data: null });
    const [editData, setEditData] = useState({});
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const [confirmDialog, setConfirmDialog] = useState({ open: false, title: '', content: '', onConfirm: () => {} });
    const [tariffRefreshKey, setTariffRefreshKey] = useState(0);

    useEffect(() => { fetchServices(); }, []);

    const fetchServices = async () => {
        setLoading(true);
        try {
            const response = await getAllServiceTypes();
            setServices(response.data);
        } catch (err) { 
            showSnackbar('Не удалось загрузить список услуг.', 'error'); 
        } finally { 
            setLoading(false); 
        }
    };

    const showSnackbar = (message, severity = 'info') => setSnackbar({ open: true, message, severity });
    
    const handleAddOrUpdate = async () => {
        try {
            if (modal.type === 'service') {
                await (modal.data?.id ? updateServiceType(modal.data.id, editData) : createServiceType(editData));
                showSnackbar(`Услуга успешно ${modal.data?.id ? 'обновлена' : 'создана'}!`, 'success');
                fetchServices();
            } else if (modal.type === 'tariff') {
                await updateTariff(modal.data.id, editData);
                showSnackbar('Тариф успешно обновлен!', 'success');
                setTariffRefreshKey(prevKey => prevKey + 1);
            }
            handleCloseModal();
        } catch (err) {
            showSnackbar(`Ошибка: ${err.response?.data?.message || 'Не удалось сохранить данные.'}`, 'error');
        }
    };

    const handleDelete = (item, type) => {
        setConfirmDialog({
            open: true,
            title: `Удалить ${type === 'service' ? 'услугу' : 'тариф'}?`,
            content: `Вы уверены, что хотите удалить "${type === 'service' ? item.name : `тариф от ${new Date(item.effectiveDate).toLocaleDateString()}`}"?`,
            onConfirm: () => type === 'service' ? confirmDeleteService(item.id) : confirmDeleteTariff(item.id)
        });
    };
    
    const confirmDeleteService = async (id) => {
        try {
            await deleteServiceType(id);
            showSnackbar('Услуга успешно удалена.', 'success');
            fetchServices();
        } catch (err) { 
            showSnackbar(err.response?.data?.message || 'Ошибка при удалении услуги.', 'error'); 
        }
        setConfirmDialog({ ...confirmDialog, open: false });
    };

    const confirmDeleteTariff = async (id) => {
        try {
            await deleteTariff(id);
            showSnackbar('Тариф успешно удален.', 'success');
            setTariffRefreshKey(prevKey => prevKey + 1);
        } catch (err) { 
            showSnackbar('Ошибка при удалении тарифа.', 'error'); 
        }
        setConfirmDialog({ ...confirmDialog, open: false });
    };

    const handleOpenModal = (type, data) => { 
        setModal({ open: true, type, data }); 
        setEditData(data); 
    };
    
    const handleCloseModal = () => { 
        setModal({ open: false, type: '', data: null }); 
        setEditData({}); 
    };

    return (
        <Container sx={{ py: 6, minHeight: '100vh' }}>
            <Box sx={{ mb: 6, textAlign: 'center' }}>
                <Typography 
                    variant="h3" 
                    fontWeight="800" 
                    gutterBottom
                    sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        color: 'transparent',
                        animation: `${fadeIn} 1s ease-out`
                    }}
                >
                    Настройки биллинга
                </Typography>
                <Typography 
                    variant="h6" 
                    color="text.secondary" 
                    sx={{ 
                        animation: `${fadeIn} 1.2s ease-out`,
                        fontWeight: '400'
                    }}
                >
                    Управление услугами и тарифами системы
                </Typography>
            </Box>

            <Grid container spacing={4}>
                <Grid item xs={12} lg={5}>
                    <ServiceTypeManager
                        services={services}
                        onServiceAdded={async (data) => { 
                            await createServiceType(data); 
                            fetchServices(); 
                            showSnackbar('Услуга успешно добавлена!', 'success'); 
                        }}
                        onServiceUpdated={(data) => handleOpenModal('service', data)}
                        onServiceDeleted={(service) => handleDelete(service, 'service')}
                        loading={loading}
                    />
                </Grid>
                <Grid item xs={12} lg={7}>
                   <TariffManager 
                        services={services} 
                        onTariffUpdated={(data) => handleOpenModal('tariff', data)}
                        onTariffDeleted={(tariff) => handleDelete(tariff, 'tariff')}
                        showSnackbar={showSnackbar}
                        refreshKey={tariffRefreshKey}
                    />
                </Grid>
            </Grid>
            <InvoiceGenerator showSnackbar={showSnackbar} />
            <Dialog 
                open={modal.open} 
                onClose={handleCloseModal} 
                fullWidth 
                maxWidth="xs"
                PaperProps={{
                    sx: {
                        borderRadius: 4,
                        background: 'linear-gradient(145deg, #ffffff 0%, #f8f9ff 100%)',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.15)'
                    }
                }}
            >
                <DialogTitle sx={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '1.25rem'
                }}>
                    Редактировать {modal.type === 'service' ? 'услугу' : 'тариф'}
                </DialogTitle>
                <DialogContent sx={{ p: 3 }}>
                    {modal.type === 'service' && (
                        <Box sx={{ pt: 1 }}>
                        <TextField 
                            autoFocus 
                            margin="dense" 
                            label="Название услуги" 
                            fullWidth 
                            value={editData.name || ''} 
                            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        />
                        <Autocomplete
                            freeSolo
                            options={UNIT_SUGGESTIONS}
                            value={editData.unitOfMeasurement || ''}
                            onChange={(e, val) => setEditData({ ...editData, unitOfMeasurement: val })}
                            renderInput={(params) => (
                                <TextField {...params} margin="dense" label="Ед. изм." fullWidth />
                            )}
                        />
                    </Box>
                    )}
                    {modal.type === 'tariff' && (
                        <Box sx={{ pt: 1 }}>
                            <TextField 
                                margin="dense" 
                                label="Цена, Br" 
                                type="number" 
                                fullWidth 
                                value={editData.price || ''} 
                                onChange={(e) => setEditData({ ...editData, price: e.target.value })}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                    }
                                }}
                            />
                            <Autocomplete 
                                freeSolo 
                                options={UNIT_SUGGESTIONS} 
                                value={editData.unitOfMeasurement || ''} 
                                onChange={(e, val) => setEditData({ ...editData, unitOfMeasurement: val })}
                                renderInput={(params) => (
                                    <TextField 
                                        {...params} 
                                        margin="dense" 
                                        label="Ед. изм." 
                                        fullWidth 
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2,
                                            }
                                        }}
                                    />
                                )} 
                            />
                            <TextField 
                                margin="dense" 
                                label="Действует с" 
                                type="date" 
                                fullWidth 
                                value={(editData.effectiveDate || '').split('T')[0]} 
                                onChange={(e) => setEditData({ ...editData, effectiveDate: e.target.value })} 
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                    }
                                }}
                            />
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 3, gap: 1 }}>
                    <Button 
                        onClick={handleCloseModal}
                        variant="outlined"
                        sx={{
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: '600',
                            px: 3
                        }}
                    >
                        Отмена
                    </Button>
                    <Button 
                        onClick={handleAddOrUpdate} 
                        variant="contained"
                        sx={{
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: '600',
                            px: 3,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            boxShadow: '0 4px 14px rgba(102, 126, 234, 0.3)',
                            '&:hover': {
                                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                                transform: 'translateY(-1px)'
                            },
                            transition: 'all 0.3s ease'
                        }}
                    >
                        Сохранить
                    </Button>
                </DialogActions>
            </Dialog>

            <ConfirmationDialog {...confirmDialog} onClose={() => setConfirmDialog({ ...confirmDialog, open: false })} />
            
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
                        fontWeight: '500',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                        '& .MuiAlert-icon': {
                            fontSize: '1.5rem'
                        }
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Container>
    );
}