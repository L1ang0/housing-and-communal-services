// Путь: src/pages/admin/AllInvoicesPage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
    Container, Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, CircularProgress, Alert, Chip, IconButton, Collapse,
    TextField, InputAdornment, Grid, Card, CardContent, alpha, useTheme, Tooltip
} from '@mui/material';
import { 
    Receipt as ReceiptIcon, 
    Paid as PaidIcon, 
    HourglassTop as HourglassTopIcon, 
    CreditCard as CreditCardIcon, 
    Search as SearchIcon, 
    ExpandMore as ExpandMoreIcon,
    FilterList as FilterListIcon,
    AccountBalance as AccountBalanceIcon,
    AttachMoney as MoneyIcon,
    Info as InfoIcon
} from '@mui/icons-material';
import { keyframes } from '@emotion/react';
import axios from 'axios';

// Анимация появления
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

// Компонент для статуса с улучшенными цветами
const InvoiceStatusChip = ({ status }) => {
    const theme = useTheme();
    
    const statusMap = {
        UNPAID: { 
            label: 'Не оплачен', 
            color: 'warning', 
            icon: <HourglassTopIcon sx={{ fontSize: 16 }} />,
            bgColor: alpha(theme.palette.warning.main, 0.15),
            textColor: theme.palette.warning.dark,
            borderColor: alpha(theme.palette.warning.main, 0.3)
        },
        PAID: { 
            label: 'Оплачен', 
            color: 'success', 
            icon: <PaidIcon sx={{ fontSize: 16 }} />,
            bgColor: alpha(theme.palette.success.main, 0.15),
            textColor: theme.palette.success.dark,
            borderColor: alpha(theme.palette.success.main, 0.3)
        },
        OVERDUE: { 
            label: 'Просрочен', 
            color: 'error', 
            icon: <CreditCardIcon sx={{ fontSize: 16 }} />,
            bgColor: alpha(theme.palette.error.main, 0.15),
            textColor: theme.palette.error.dark,
            borderColor: alpha(theme.palette.error.main, 0.3)
        }
    };
    
    const { label, color, icon, bgColor, textColor, borderColor } = statusMap[status] || { 
        label: status, 
        color: 'default',
        bgColor: alpha(theme.palette.grey[500], 0.15),
        textColor: theme.palette.grey[700],
        borderColor: alpha(theme.palette.grey[500], 0.3)
    };
    
    return (
        <Chip 
            label={label} 
            color={color} 
            icon={icon}
            size="small" 
            sx={{ 
                fontWeight: 700,
                fontSize: '0.75rem',
                backgroundColor: bgColor,
                color: textColor,
                border: `1px solid ${borderColor}`,
                backdropFilter: 'blur(10px)',
                '&:hover': {
                    transform: 'translateY(-1px)',
                    boxShadow: 2
                },
                transition: 'all 0.2s ease',
                '& .MuiChip-icon': {
                    color: `${textColor} !important`
                }
            }} 
        />
    );
};

// Статистическая карточка
const StatCard = ({ title, value, icon, color = 'primary', subtitle }) => (
    <Card 
        sx={{ 
            background: `linear-gradient(135deg, ${alpha(useTheme().palette[color].main, 0.1)} 0%, ${alpha(useTheme().palette[color].main, 0.05)} 100%)`,
            border: `1px solid ${alpha(useTheme().palette[color].main, 0.2)}`,
            borderRadius: 3,
            animation: `${fadeIn} 0.5s ease`,
            transition: 'all 0.3s ease',
            '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: 4
            },
            height: '100%'
        }}
    >
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <Box sx={{ flex: 1 }}>
                    <Typography color="text.secondary" variant="body2" fontWeight={600} gutterBottom>
                        {title}
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" color={`${color}.main`} gutterBottom>
                        {value}
                    </Typography>
                    {subtitle && (
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                            {subtitle}
                        </Typography>
                    )}
                </Box>
                <Box 
                    sx={{ 
                        p: 1.5, 
                        borderRadius: 2, 
                        backgroundColor: alpha(useTheme().palette[color].main, 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    {icon}
                </Box>
            </Box>
        </CardContent>
    </Card>
);

// Компонент для строки таблицы с улучшенным дизайном
const InvoiceRow = ({ invoice, index }) => {
    const [open, setOpen] = useState(false);
    const theme = useTheme();
    
    return (
        <React.Fragment>
            <TableRow 
                hover 
                sx={{ 
                    '& > *': { borderBottom: 'unset' }, 
                    cursor: 'pointer',
                    animation: `${fadeIn} 0.3s ease ${index * 0.1}s both`,
                    backgroundColor: open ? alpha(theme.palette.primary.main, 0.02) : 'inherit',
                    '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.04),
                        transform: 'scale(1.001)'
                    },
                    transition: 'all 0.2s ease'
                }} 
                onClick={() => setOpen(!open)}
            >
                <TableCell sx={{ width: '5%' }}>
                    <IconButton 
                        size="small" 
                        sx={{
                            transform: open ? 'rotate(180deg)' : 'none',
                            transition: 'transform 0.3s ease',
                            color: theme.palette.primary.main
                        }}
                    >
                        <ExpandMoreIcon />
                    </IconButton>
                </TableCell>
                <TableCell sx={{ fontWeight: '600', fontSize: '0.9rem' }}>
                {new Date(invoice.period).toLocaleString('ru-RU', { month: 'long', year: 'numeric' })}
                </TableCell>
                <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AccountBalanceIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" fontFamily="monospace">
                            {invoice.accountNumber}
                        </Typography>
                    </Box>
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '1rem' }}>
                    {invoice.totalAmountWithPenalty.toFixed(2)} BYN
                    {invoice.penalty > 0 && (
                        <Tooltip title={`Основной долг: ${invoice.totalAmount.toFixed(2)} + Пеня: ${invoice.penalty.toFixed(2)}`}>
                            <InfoIcon sx={{ fontSize: 14, ml: 0.5, color: 'error.main', verticalAlign: 'middle' }}/>
                        </Tooltip>
                    )}
                </TableCell>
                <TableCell>
                    <InvoiceStatusChip status={invoice.status} />
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={5}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ 
                            margin: 2, 
                            p: 3, 
                            backgroundColor: alpha(theme.palette.background.default, 0.8),
                            borderRadius: 3,
                            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                            backdropFilter: 'blur(10px)'
                        }}>
                            <Typography variant="h6" fontWeight="600" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <ReceiptIcon color="primary" />
                                Детализация счета
                            </Typography>
                            <TableContainer 
                                component={Paper} 
                                variant="outlined"
                                sx={{ 
                                    borderRadius: 2,
                                    overflow: 'hidden'
                                }}
                            >
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.05) }}>
                                            <TableCell sx={{ fontWeight: 600 }}>Услуга</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600 }}>Потребление</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600 }}>Тариф</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600 }}>Сумма</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {invoice.details.map((line, lineIndex) => (
                                            <TableRow 
                                                key={lineIndex}
                                                sx={{ 
                                                    '&:last-child td, &:last-child th': { border: 0 },
                                                    '&:hover': {
                                                        backgroundColor: alpha(theme.palette.primary.main, 0.03)
                                                    }
                                                }}
                                            >
                                                <TableCell sx={{ fontWeight: 500 }}>
                                                {line.serviceTypeName}
                                                {line.calculationNote && (
                                                        <Tooltip title={line.calculationNote} arrow>
                                                            <InfoIcon 
                                                                fontSize="inherit" 
                                                                color="action" 
                                                                sx={{ ml: 0.5, verticalAlign: 'middle', cursor: 'help', opacity: 0.7 }} 
                                                            />
                                                        </Tooltip>
                                                    )}
                                                    </TableCell>
                                                <TableCell align="right">
                                                    {line.consumption} {line.unitOfMeasurement}
                                                </TableCell>
                                                <TableCell align="right">{line.pricePerUnit} BYN</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 600 }}>
                                                    {line.amount.toFixed(2)} BYN
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {invoice.penalty > 0 && (
                                            <TableRow sx={{ backgroundColor: alpha(theme.palette.error.main, 0.1) }}>
                                                <TableCell colSpan={3} align="right" sx={{ fontWeight: 700 }}>Пеня:</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 800, color: 'error.dark' }}>
                                                    {invoice.penalty.toFixed(2)} BYN
                                                </TableCell>
                                            </TableRow>
                                        )}
                                        <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.02) }}>
                                            <TableCell colSpan={3} align="right" sx={{ fontWeight: 700 }}>
                                                ИТОГО:
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 800, fontSize: '1rem' }}>
                                                {invoice.totalAmount.toFixed(2)} BYN
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
        </React.Fragment>
    );
};

export function AllInvoicesPage() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const theme = useTheme();

    useEffect(() => {
        const fetchAllInvoices = async () => {
            setLoading(true);
            try {
                const response = await axios.get('/api/invoices/all'); 
                setInvoices(response.data);
            } catch (err) {
                setError('Не удалось загрузить список счетов.');
            } finally {
                setLoading(false);
            }
        };
        fetchAllInvoices();
    }, []);

    const filteredInvoices = useMemo(() => {
        return invoices.filter(invoice => {
            const statusMatch = statusFilter === 'ALL' || invoice.status === statusFilter;
            const searchMatch = !searchTerm || invoice.accountNumber.includes(searchTerm);
            return statusMatch && searchMatch;
        });
    }, [invoices, searchTerm, statusFilter]);

    // Статистика
    const stats = useMemo(() => {
        const total = invoices.length;
        const paid = invoices.filter(i => i.status === 'PAID').length;
        const unpaid = invoices.filter(i => i.status === 'UNPAID').length;
        const overdue = invoices.filter(i => i.status === 'OVERDUE').length;
        
        // Расчет сумм
        const totalAmount = invoices.reduce((sum, invoice) => sum + invoice.totalAmountWithPenalty, 0);
        const paidAmount = invoices.filter(i => i.status === 'PAID').reduce((sum, invoice) => sum + invoice.totalAmountWithPenalty, 0);
        const unpaidAmount = invoices.filter(i => i.status === 'UNPAID').reduce((sum, invoice) => sum + invoice.totalAmountWithPenalty, 0);
        const overdueAmount = invoices.filter(i => i.status === 'OVERDUE').reduce((sum, invoice) => sum + invoice.totalAmountWithPenalty, 0);
        
        return { total, paid, unpaid, overdue, totalAmount, paidAmount, unpaidAmount, overdueAmount };
    }, [invoices]);

    return (
        <Container maxWidth="xl" sx={{ py: 4, animation: `${fadeIn} 0.5s ease` }}>
            {/* Заголовок */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <Box 
                    sx={{ 
                        p: 1.5, 
                        borderRadius: 3, 
                        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                        boxShadow: 3
                    }}
                >
                    <ReceiptIcon sx={{ fontSize: 32, color: 'white' }} />
                </Box>
                <Box>
                    <Typography variant="h4" fontWeight="bold" gutterBottom>
                        Все счета пользователей
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Управление и мониторинг всех счетов системы
                    </Typography>
                </Box>
            </Box>

            {/* Статистика по количеству */}
            <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
                Статистика по количеству счетов
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3} sx ={{width: '250px'}}>
                    <StatCard 
                        title="Всего счетов" 
                        value={stats.total} 
                        icon={<ReceiptIcon color="primary" />}
                        color="primary"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3} sx ={{width: '250px'}}>
                    <StatCard 
                        title="Оплачено" 
                        value={stats.paid} 
                        icon={<PaidIcon color="success" />}
                        color="success"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3} sx ={{width: '250px'}}>
                    <StatCard 
                        title="Не оплачено" 
                        value={stats.unpaid} 
                        icon={<HourglassTopIcon color="warning" />}
                        color="warning"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3} sx ={{width: '250px'}}>
                    <StatCard 
                        title="Просрочено" 
                        value={stats.overdue} 
                        icon={<CreditCardIcon color="error" />}
                        color="error"
                    />
                </Grid>
            </Grid>

            {/* Статистика по суммам */}
            <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
                Статистика по суммам счетов
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}  sx ={{width: '250px'}}>
                    <StatCard 
                        title="Общая сумма" 
                        value={`${stats.totalAmount.toFixed(2)} BYN`}
                        subtitle="Сумма всех счетов"
                        icon={<MoneyIcon color="primary" />}
                        color="primary"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}  sx ={{width: '250px'}}>
                    <StatCard 
                        title="Оплаченная сумма" 
                        value={`${stats.paidAmount.toFixed(2)} BYN`}
                        subtitle={`${stats.paid > 0 ? ((stats.paidAmount / stats.totalAmount) * 100).toFixed(1) : '0'}% от общей`}
                        icon={<PaidIcon color="success" />}
                        color="success"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}  sx ={{width: '250px'}}>
                    <StatCard 
                        title="Неоплаченная сумма" 
                        value={`${stats.unpaidAmount.toFixed(2)} BYN`}
                        subtitle={`${stats.unpaid > 0 ? ((stats.unpaidAmount / stats.totalAmount) * 100).toFixed(1) : '0'}% от общей`}
                        icon={<HourglassTopIcon color="warning" />}
                        color="warning"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}  sx ={{width: '250px'}}>
                    <StatCard 
                        title="Просроченная сумма" 
                        value={`${stats.overdueAmount.toFixed(2)} BYN`}
                        subtitle={`${stats.overdue > 0 ? ((stats.overdueAmount / stats.totalAmount) * 100).toFixed(1) : '0'}% от общей`}
                        icon={<CreditCardIcon color="error" />}
                        color="error"
                    />
                </Grid>
            </Grid>

            {/* Панель фильтров и поиска */}
            <Card 
                sx={{ 
                    mb: 3, 
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`,
                    backdropFilter: 'blur(10px)',
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                }}
            >
                <CardContent sx={{ p: 3 }}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <TextField 
                                fullWidth 
                                size="medium"
                                placeholder="Поиск по лицевому счету..."
                                value={searchTerm} 
                                onChange={e => setSearchTerm(e.target.value)} 
                                InputProps={{ 
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon color="primary" />
                                        </InputAdornment>
                                    ),
                                    sx: { borderRadius: 2 }
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} md={6} sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                <FilterListIcon color="action" />
                                <Chip 
                                    label="Все" 
                                    onClick={() => setStatusFilter('ALL')} 
                                    variant={statusFilter === 'ALL' ? 'filled' : 'outlined'}
                                    color="primary"
                                />
                                <Chip 
                                    label="Неоплаченные" 
                                    onClick={() => setStatusFilter('UNPAID')} 
                                    variant={statusFilter === 'UNPAID' ? 'filled' : 'outlined'}
                                    color="warning"
                                />
                                <Chip 
                                    label="Оплаченные" 
                                    onClick={() => setStatusFilter('PAID')} 
                                    variant={statusFilter === 'PAID' ? 'filled' : 'outlined'}
                                    color="success"
                                />
                                <Chip 
                                    label="Просроченные" 
                                    onClick={() => setStatusFilter('OVERDUE')} 
                                    variant={statusFilter === 'OVERDUE' ? 'filled' : 'outlined'}
                                    color="error"
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            
            {/* Информация о фильтрации */}
            {!loading && !error && (
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                        Показано {filteredInvoices.length} из {invoices.length} счетов
                    </Typography>
                    {statusFilter !== 'ALL' && (
                        <Typography variant="body2" color="primary" fontWeight="600">
                            Фильтр: { 
                                statusFilter === 'PAID' ? 'Оплаченные' : 
                                statusFilter === 'UNPAID' ? 'Неоплаченные' : 
                                'Просроченные'
                            }
                        </Typography>
                    )}
                </Box>
            )}
            
            {/* Загрузка */}
            {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                    <CircularProgress size={60} thickness={4} />
                </Box>
            )}
            
            {/* Ошибка */}
            {error && (
                <Alert 
                    severity="error" 
                    sx={{ 
                        borderRadius: 3,
                        mb: 3
                    }}
                >
                    {error}
                </Alert>
            )}
            
            {/* Таблица */}
            {!loading && !error && (
                <Card 
                    sx={{ 
                        borderRadius: 3,
                        overflow: 'hidden',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
                    }}
                >
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.05) }}>
                                    <TableCell sx={{ width: '5%', fontWeight: 700 }} />
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.9rem' }}>Период</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.9rem' }}>Лицевой счет</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.9rem' }}>Сумма</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.9rem' }}>Статус</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredInvoices.length > 0 ? (
                                    filteredInvoices.map((invoice, index) => (
                                        <InvoiceRow key={invoice.id} invoice={invoice} index={index} />
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                                            <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
                                                <ReceiptIcon sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
                                                <Typography variant="h6" gutterBottom>
                                                    Счета не найдены
                                                </Typography>
                                                <Typography variant="body2">
                                                    Попробуйте изменить параметры фильтрации
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            )}
        </Container>
    );
}