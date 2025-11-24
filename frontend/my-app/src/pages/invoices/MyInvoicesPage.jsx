import React, { useState, useEffect } from 'react';
import {
    Container, Box, Typography, Paper, Grid, CircularProgress, Alert,
    Chip, Card, CardContent, Divider, Collapse, Button,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Dialog, DialogContent, Snackbar, Fade, Zoom, Avatar, Tooltip,
    useTheme, alpha, IconButton
} from '@mui/material';
import { 
    Receipt as ReceiptIcon, 
    ExpandMore as ExpandMoreIcon, 
    CreditCard as CreditCardIcon, 
    Paid as PaidIcon, 
    HourglassTop as HourglassTopIcon,
    AccountBalance as AccountIcon,
    CalendarToday as CalendarIcon,
    Payment as PaymentIcon,
    Info as InfoIcon,
    Download as DownloadIcon,
    Share as ShareIcon,
    TrendingUp as TrendingIcon
} from '@mui/icons-material';
import { getMyInvoices, createPaymentIntent, downloadInvoicePdf } from '../../shared/api/invoices';
import CheckoutForm from './CheckoutForm';

// Градиенты для карточек в стиле банковских карт
const cardGradients = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
];

// Компонент для красивого отображения статуса счета
const InvoiceStatusChip = ({ status }) => {
    const statusMap = {
        UNPAID: { 
            label: 'Ожидает оплаты', 
            color: 'warning', 
            icon: <HourglassTopIcon />,
            gradient: 'linear-gradient(135deg, #7f98fb 0%, #6f78eb 100%)'
        },
        PAID: { 
            label: 'Оплачен', 
            color: 'success', 
            icon: <PaidIcon />,
            gradient: 'linear-gradient(135deg, #56ab2f 0%, #a8e6cf 100%)'
        },
        OVERDUE: { 
            label: 'Просрочен', 
            color: 'error', 
            icon: <CreditCardIcon />,
            gradient: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)'
        }
    };
    const { label, color, icon, gradient } = statusMap[status] || { label: status, color: 'default' };
    
    return (
        <Chip 
            label={label} 
            color={color} 
            icon={icon} 
            size="small" 
            sx={{ 
                fontWeight: 700,
                background: gradient,
                color: 'white',
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                '& .MuiChip-icon': { color: 'white' }
            }} 
        />
    );
};

// Компонент для одной карточки счета в стиле банковской карты
const InvoiceCard = ({ invoice, onPay, isPaying, onDownload, isDownloading, gradient }) => {
    const [expanded, setExpanded] = useState(false);
    const theme = useTheme();
    const periodDate = new Date(invoice.period);
    const periodName = periodDate.toLocaleString('ru-RU', { month: 'long', year: 'numeric' });
    
    // Получаем уникальный градиент на основе ID счета
    const cardGradient = gradient || cardGradients[invoice.id % cardGradients.length];

    return (
        <Zoom in timeout={800} style={{ transitionDelay: `${invoice.id * 100}ms` }}>
            <Card 
                elevation={4} 
                sx={{ 
                    borderRadius: 4,
                    background: cardGradient,
                    color: 'white',
                    minHeight: 280,
                    
                    width: '540px',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    position: 'relative',
                    overflow: 'visible',
                    '&:hover': { 
                        transform: 'translateY(-8px) rotateX(5deg)',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                    },
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '60%',
                        background: 'linear-gradient(180deg, rgba(255,255,255,0.2) 0%, transparent 100%)',
                        borderRadius: '16px 16px 0 0',
                    }
                }}
            >
                {/* Декоративные элементы */}
                <Box sx={{ 
                    position: 'absolute',
                    top: 20,
                    right: 20,
                    opacity: 0.1,
                    fontSize: 48
                }}>
                    <CreditCardIcon fontSize="inherit" />
                </Box>

                <CardContent sx={{ 
                    p: 3, 
                    flex: 1, 
                    display: 'flex', 
                    flexDirection: 'column',
                    position: 'relative',
                    zIndex: 2 
                }}>
                    {/* Заголовок карточки */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                        <Box>
                            <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 500 }}>
                                ЛИЦЕВОЙ СЧЕТ
                            </Typography>
                            <Typography variant="h6" fontWeight="800" sx={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                                {invoice.accountNumber}
                            </Typography>
                        </Box>
                        <InvoiceStatusChip status={invoice.status} />
                    </Box>

                    {/* Основная информация */}
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
                            Счет за {periodName}
                        </Typography>
                        <Typography variant="h3" fontWeight="800" sx={{ 
                            textShadow: '0 4px 8px rgba(0,0,0,0.4)',
                            background: 'linear-gradient(45deg, #fff 90%, #f0f0f0 90%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',

                            mb: 1
                        }}>
                            {invoice.totalAmountWithPenalty.toFixed(2)} Br
                        </Typography>
                        {invoice.penalty > 0 && (
                            <Typography variant="body2" sx={{ opacity: 0.9, color: 'rgba(255, 200, 200, 0.9)', fontWeight: '500', mb: 1 }}>
                                (в т.ч. основной долг: {invoice.totalAmount.toFixed(2)} + пеня: {invoice.penalty.toFixed(2)})
                            </Typography>
                        )}
                        <Typography variant="caption" sx={{ opacity: 0.8 }}>
                            Сформирован • {new Date(invoice.createdAt).toLocaleDateString('ru-RU')}
                        </Typography>
                    </Box>

                    {/* Дополнительная информация в виде "чипов" */}
                    <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                        <Chip 
                            icon={<CalendarIcon />}
                            label={periodName}
                            size="small"
                            sx={{ 
                                background: 'rgba(255,255,255,0.2)', 
                                color: 'white',
                                backdropFilter: 'blur(10px)'
                            }}
                        />
                        <Chip 
                            icon={<AccountIcon />}
                            label={`${invoice.details.length} услуг`}
                            size="small"
                            sx={{ 
                                background: 'rgba(255,255,255,0.2)', 
                                color: 'white',
                                backdropFilter: 'blur(10px)'
                            }}
                        />
                    </Box>
                </CardContent>

                {/* Кнопки действий */}
                <Box sx={{ 
                    p: 2, 
                    background: 'rgba(0,0,0,0.1)',
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)'
                }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Tooltip title="Подробная информация">
                            <Button 
                                onClick={() => setExpanded(!expanded)}
                                endIcon={<ExpandMoreIcon sx={{ 
                                    transform: expanded ? 'rotate(180deg)' : 'none', 
                                    transition: 'transform 0.3s' 
                                }} />}
                                sx={{ 
                                    color: 'white',
                                    '&:hover': { background: 'rgba(255,255,255,0.1)' }
                                }}
                            >
                                {expanded ? 'Скрыть' : 'Детали'}
                            </Button>
                        </Tooltip>

                        {(invoice.status === 'UNPAID' || invoice.status === 'OVERDUE') && (
                            <Button 
                                variant="contained"
                                startIcon={isPaying ? <CircularProgress size={20} color="inherit" /> : <PaymentIcon />} 
                                onClick={() => onPay(invoice.id, invoice.totalAmountWithPenalty)}
                                disabled={isPaying}
                                sx={{
                                    background: 'linear-gradient(45deg, #fff 30%, #f0f0f0 90%)',
                                    color: theme.palette.primary.dark,
                                    fontWeight: 'bold',
                                    px: 3,
                                    '&:hover': {
                                        background: 'linear-gradient(45deg, #f0f0f0 30%, #e0e0e0 90%)',
                                        transform: 'scale(1.05)'
                                    },
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                                }}
                            >
                                {isPaying ? 'Оплата...' : 'Оплатить'}
                            </Button>
                        )}

                        {invoice.status === 'PAID' && (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Tooltip title="Скачать квитанцию">
                                        <IconButton 
                                    sx={{ color: 'white' }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDownload(invoice.id);
                                    }}
                                    disabled={isDownloading}
                                >
                                    {isDownloading ? <CircularProgress size={24} color="inherit" /> : <DownloadIcon />}
                                </IconButton>
                                </Tooltip>
                                <Tooltip title="Поделиться">
                                    <IconButton sx={{ color: 'white' }}>
                                        <ShareIcon />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        )}
                    </Box>
                </Box>

                {/* Раскрывающаяся детализация */}
                <Collapse in={expanded} timeout="auto" unmountOnExit>
                    <Box sx={{ 
                        background: 'rgba(255,255,255,0.95)',
                        color: 'text.primary',
                        borderRadius: '0 0 16px 16px'
                    }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight="600" gutterBottom color="primary">
                                Детализация начислений
                            </Typography>
                            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell><strong>Услуга</strong></TableCell>
                                            <TableCell align="right"><strong>Потребление</strong></TableCell>
                                            <TableCell align="right"><strong>Тариф</strong></TableCell>
                                            <TableCell align="right"><strong>Сумма</strong></TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {invoice.details.map((line, index) => (
                                            <TableRow 
                                                key={index}
                                                sx={{ 
                                                    '&:last-child td, &:last-child th': { border: 0 },
                                                    '&:hover': { background: alpha(theme.palette.primary.main, 0.04) }
                                                }}
                                            >
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <TrendingIcon color="primary" sx={{ fontSize: 16 }} />
                                                        {line.serviceTypeName}
                                                        {line.calculationNote && (
                                                            <Tooltip title={line.calculationNote}>
                                                            <InfoIcon 
                                                                fontSize="inherit" 
                                                                color="action" 
                                                                sx={{ ml: 0.5, verticalAlign: 'middle', cursor: 'help' }} 
                                                            />
                                                        </Tooltip>
                                                    )}
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="right">{line.consumption} {line.unitOfMeasurement}</TableCell>
                                                <TableCell align="right">{line.pricePerUnit} Br</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                                    {line.amount.toFixed(2)} Br
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {invoice.penalty > 0 && (
                                            <TableRow sx={{ background: alpha(theme.palette.error.main, 0.1) }}>
                                                <TableCell colSpan={3} align="right"><strong>Пеня:</strong></TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: 'error.main' }}>
                                                    {invoice.penalty.toFixed(2)} Br
                                                </TableCell>
                                            </TableRow>
                                        )}
                                        <TableRow sx={{ background: alpha(theme.palette.primary.main, 0.1) }}>
                                            <TableCell colSpan={3} align="right"><strong>Итого:</strong></TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '1.1em' }}>
                                            {invoice.totalAmountWithPenalty.toFixed(2)} Br
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Box>
                </Collapse>
            </Card>
        </Zoom>
    );
};

// Главный компонент страницы
export function MyInvoicesPage() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [paymentLoading, setPaymentLoading] = useState(null);
    const [error, setError] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const theme = useTheme();
    
    // Состояния для модального окна оплаты
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [clientSecret, setClientSecret] = useState('');
    const [paymentAmount, setPaymentAmount] = useState(0);

    const [downloadingId, setDownloadingId] = useState(null);

    const handleDownloadInvoice = async (invoiceId) => {
        setDownloadingId(invoiceId);
        try {
            const response = await downloadInvoicePdf(invoiceId);
            // Создаем Blob из полученных данных
            const file = new Blob([response.data], { type: 'application/pdf' });
            
            // Создаем временную ссылку для скачивания
            const fileURL = URL.createObjectURL(file);
            const link = document.createElement('a');
            link.href = fileURL;
            link.setAttribute('download', `invoice-${invoiceId}.pdf`); // Имя файла
            document.body.appendChild(link);
            
            // "Кликаем" по ссылке, чтобы начать скачивание
            link.click();
            
            // Очищаем за собой
            link.parentNode.removeChild(link);
            URL.revokeObjectURL(fileURL);

        } catch (err) {
            showSnackbar('Не удалось скачать квитанцию.', 'error');
        } finally {
            setDownloadingId(null);
        }
    };


    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getMyInvoices();
            setInvoices(response.data);
        } catch (err) {
            setError('Не удалось загрузить ваши счета.');
        } finally {
            setLoading(false);
        }
    };
    
    const showSnackbar = (message, severity = 'info') => setSnackbar({ open: true, message, severity });

    const handlePayClick = async (invoiceId, amount) => {
        setPaymentLoading(invoiceId);
        try {
            const response = await createPaymentIntent(invoiceId);
            setClientSecret(response.data.clientSecret);
            setPaymentAmount(amount);
            setPaymentModalOpen(true);
        } catch (err) {
            showSnackbar(err.response?.data?.message || 'Не удалось начать процесс оплаты.', 'error');
        } finally {
            setPaymentLoading(null);
        }
    };

    const handlePaymentSuccess = () => {
        setPaymentModalOpen(false);
        showSnackbar('Счет успешно оплачен!', 'success');
        fetchInvoices();
    };

    // Расчет статистики
    const totalPaid = invoices.filter(i => i.status === 'PAID').reduce((sum, i) => sum + i.totalAmount, 0);
    const totalPending = invoices.filter(i => i.status === 'UNPAID').reduce((sum, i) => sum + i.totalAmount, 0);

    return (
        <Fade in timeout={800}>
            <Container maxWidth="xl" sx={{ py: 4 }}>
                {/* Заголовок страницы */}
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    mb: 4,
                    flexWrap: 'wrap',
                    gap: 3
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ 
                            width: 60, 
                            height: 60,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        }}>
                            <ReceiptIcon sx={{ fontSize: 32 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h3" fontWeight="700" gutterBottom>
                                Мои счета
                            </Typography>
                            <Typography variant="h6" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <InfoIcon color="primary" sx={{ fontSize: 20 }} />
                                Управление платежами и квитанциями
                            </Typography>
                        </Box>
                    </Box>

                    {/* Статистика */}
                    <Box sx={{ display: 'flex', gap: 3 }}>
                        <Paper sx={{ 
                            p: 2, 
                            minWidth: 150,
                            textAlign: 'center',
                            background: 'linear-gradient(135deg, #56ab2f 0%, #88e68f 100%)',
                            color: 'white'
                        }}>
                            <Typography variant="h6" fontWeight="700">{totalPaid.toFixed(2)} Br</Typography>
                            <Typography variant="caption">Оплачено</Typography>
                        </Paper>
                        <Paper sx={{ 
                            p: 2, 
                            minWidth: 150,
                            textAlign: 'center',
                            background: 'linear-gradient(135deg, #ff485b 0%, #e9848b 100%)',
                            color: 'white'
                        }}>
                            <Typography variant="h6" fontWeight="700">{totalPending.toFixed(2)} Br</Typography>
                            <Typography variant="caption">К оплате</Typography>
                        </Paper>
                    </Box>
                </Box>

                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                        <Box sx={{ textAlign: 'center' }}>
                            <CircularProgress size={60} thickness={4} />
                            <Typography variant="h6" sx={{ mt: 2 }}>Загружаем ваши счета...</Typography>
                        </Box>
                    </Box>
                )}

                {error && (
                    <Alert 
                        severity="error" 
                        sx={{ mb: 3, borderRadius: 3 }}
                        action={
                            <Button color="inherit" size="small" onClick={fetchInvoices}>
                                Повторить
                            </Button>
                        }
                    >
                        {error}
                    </Alert>
                )}
                
                {!loading && !error && (
                    invoices.length > 0 ? (
                        <Grid container spacing={3}>
                            {invoices.map((invoice, index) => (
                                <Grid item xs={12} lg={6} key={invoice.id}>
                                    <InvoiceCard 
                                        invoice={invoice} 
                                        onPay={handlePayClick}
                                        isPaying={paymentLoading === invoice.id}
                                        gradient={cardGradients[index % cardGradients.length]}
                                        onDownload={handleDownloadInvoice}
                                        isDownloading={downloadingId === invoice.id}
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
                                borderRadius: 4,
                                background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
                            }}
                        >
                            <ReceiptIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                            <Typography variant="h4" color="text.secondary" gutterBottom>
                                Счетов пока нет
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                                Новые счета формируются в начале каждого месяца
                            </Typography>
                            <Button variant="contained" size="large" startIcon={<CalendarIcon />}>
                                Календарь платежей
                            </Button>
                        </Paper>
                    )
                )}

                <Dialog 
                    open={paymentModalOpen} 
                    onClose={() => setPaymentModalOpen(false)} 
                    fullWidth 
                    maxWidth="sm"
                    PaperProps={{ sx: { borderRadius: 4 } }}
                >
                    <DialogContent sx={{ p: 4 }}>
                        {clientSecret && (
                            <CheckoutForm 
                                clientSecret={clientSecret} 
                                amount={paymentAmount}
                                onSuccess={handlePaymentSuccess}
                                onCancel={() => setPaymentModalOpen(false)}
                            />
                        )}
                    </DialogContent>
                </Dialog>

                <Snackbar 
                    open={snackbar.open} 
                    autoHideDuration={6000} 
                    onClose={() => setSnackbar({...snackbar, open: false})} 
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    TransitionComponent={Fade}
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
                    >
                        <Typography fontWeight="600">
                            {snackbar.message}
                        </Typography>
                    </Alert>
                </Snackbar>
            </Container>
        </Fade>
    );
}