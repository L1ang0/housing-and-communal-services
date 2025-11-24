import React, { useState, useEffect, useMemo } from 'react';
import {
    Box, Container, Typography, Button, CircularProgress, Alert, Card,
    CardContent, Chip, Grid, Dialog, Tabs, Tab, TextField, DialogActions,
    DialogTitle, Select, MenuItem, InputLabel, FormControl, Divider,
    List, ListItem, ListItemText, Avatar, IconButton, Tooltip, Collapse, CardActions, DialogContent,
    Paper, InputAdornment, Table, TableHead, TableRow, TableCell, TableBody, TableSortLabel, TableContainer
} from '@mui/material';
import {
    Add as AddIcon, Chat as ChatIcon,
    Send as SendIcon, ExpandMore as ExpandMoreIcon, Delete as DeleteIcon, Edit as EditIcon,
    Search as SearchIcon
} from '@mui/icons-material';
import { useAuth } from '../../shared/hooks/useAuth';
import { getMyRequests, getAllRequests, createRequest, updateRequestStatus, cancelRequest, addComment, updateRequest } from '../../shared/api/requests';
import { getMyUnits } from '../../shared/api/units';

// --- КОМПОНЕНТЫ ---

// Компонент для отображения статуса
const StatusChip = ({ status }) => {
    const statusMap = {
        OPEN: { label: 'Открыта', color: 'primary' },
        IN_PROGRESS: { label: 'В работе', color: 'warning' },
        COMPLETED: { label: 'Выполнена', color: 'success' },
        CLOSED: { label: 'Закрыта', color: 'default' }
    };
    return <Chip label={statusMap[status]?.label || status} color={statusMap[status]?.color || 'default'} size="small" />;
};

// Компонент для комментариев
const CommentSection = ({ request, onCommentAdded }) => {
    const [newComment, setNewComment] = useState('');
    const handleSubmit = async () => {
        if (!newComment.trim()) return;
        try {
            await addComment(request.id, newComment);
            setNewComment('');
            onCommentAdded();
        } catch (error) {
            console.error("Failed to add comment:", error);
        }
    };
    return (
        <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>Комментарии</Typography>
            <List dense>
                {request.comments?.map(comment => (
                    <ListItem key={comment.id}><ListItemText primary={comment.text} secondary={`- ${comment.authorFullName}, ${new Date(comment.createdAt).toLocaleString('ru-RU')}`} /></ListItem>
                ))}
            </List>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <TextField fullWidth size="small" label="Написать комментарий..." value={newComment} onChange={e => setNewComment(e.target.value)} />
                <IconButton onClick={handleSubmit} color="primary"><SendIcon /></IconButton>
            </Box>
        </Box>
    );
};

// Компонент для одной строки таблицы (RequestTableRow)
const RequestTableRow = ({ request, isNew, canManage, canEdit, canCancel, onStatusChange, onCancel, onEdit, onCommentAdded, onMarkAsRead }) => {
    const [open, setOpen] = useState(false);

    const handleExpandClick = () => {
        if (isNew && !open) {
            onMarkAsRead(request.id);
        }
        setOpen(!open);
    };

    return (
        <React.Fragment>
            {/* Основная видимая строка */}
            <TableRow hover sx={{
                backgroundColor: isNew ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                    backgroundColor: isNew ? 'rgba(25, 118, 210, 0.12)' : 'rgba(0, 0, 0, 0.04)',
                    transform: 'translateY(-1px)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                },
                '& > *': { borderBottom: 'unset' }
            }}>
                <TableCell sx={{ width: '5%' }}>
                    <IconButton 
                        aria-label="expand row" 
                        size="small" 
                        onClick={handleExpandClick}
                        sx={{
                            transition: 'all 0.2s',
                            '&:hover': {
                                backgroundColor: 'primary.main',
                                color: 'white',
                                transform: 'scale(1.1)'
                            }
                        }}
                    >
                        <ExpandMoreIcon sx={{ 
                            transform: open ? 'rotate(180deg)' : 'none', 
                            transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' 
                        }}/>
                    </IconButton>
                </TableCell>
                <TableCell>
                    <Typography variant="body2" fontWeight="500">
                        {new Date(request.createdAt).toLocaleDateString('ru-RU')}
                    </Typography>
                </TableCell>
                <TableCell>
                    <Tooltip title={request.title}>
                        <Typography noWrap sx={{ 
                            maxWidth: 150,
                            fontWeight: '500',
                            color: 'text.primary'
                        }}>
                            {request.title}
                        </Typography>
                    </Tooltip>
                </TableCell>
                <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar 
                            sx={{ 
                                width: 32, 
                                height: 32, 
                                fontSize: '0.875rem',
                                bgcolor: 'primary.light'
                            }}
                        >
                            {request.creatorFullName?.split(' ').map(n => n[0]).join('')}
                        </Avatar>
                        <Typography variant="body2" fontWeight="500">
                            {request.creatorFullName}
                        </Typography>
                    </Box>
                </TableCell>
                <TableCell>
                    <Typography variant="body2" color="text.secondary">
                        {request.unitAddress}
                    </Typography>
                </TableCell>
                <TableCell>
                    <StatusChip status={request.status} />
                </TableCell>
                <TableCell align="right">
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                        {canEdit && (
                            <Tooltip title="Редактировать">
                                <IconButton 
                                    size="small" 
                                    onClick={() => onEdit(request)}
                                    sx={{
                                        backgroundColor: 'action.hover',
                                        '&:hover': {
                                            backgroundColor: 'primary.main',
                                            color: 'white'
                                        }
                                    }}
                                >
                                    <EditIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}
                        {canCancel && (
                            <Tooltip title="Отменить">
                                <IconButton 
                                    size="small" 
                                    onClick={() => onCancel(request.id)}
                                    sx={{
                                        backgroundColor: 'rgba(211, 47, 47, 0.08)',
                                        '&:hover': {
                                            backgroundColor: 'error.main',
                                            color: 'white'
                                        }
                                    }}
                                >
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}
                    </Box>
                </TableCell>
            </TableRow>
            
            {/* Скрытая строка с деталями, которая раскрывается */}
            <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={7}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ 
                            margin: 2, 
                            p: 3, 
                            backgroundColor: 'background.default',
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 3,
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                            position: 'relative',
                            overflow: 'hidden',
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: 4,
                                height: '100%',
                                backgroundColor: 'primary.main'
                            }
                        }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                                <Typography 
                                    variant="h6" 
                                    component="div" 
                                    sx={{ 
                                        fontWeight: '600',
                                        color: 'text.primary',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                    }}
                                >
                                    <ChatIcon color="primary" />
                                    Детали заявки
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Создана: {new Date(request.createdAt).toLocaleString('ru-RU')}
                                    </Typography>
                                    {request.updatedAt !== request.createdAt && (
                                        <Typography variant="body2" color="text.secondary">
                                            • Обновлена: {new Date(request.updatedAt).toLocaleString('ru-RU')}
                                        </Typography>
                                    )}
                                </Box>
                            </Box>
                            
                            <Box sx={{ mb: 3 }}>
                                <Typography 
                                    variant="subtitle1" 
                                    sx={{ 
                                        fontWeight: '600', 
                                        mb: 1,
                                        color: 'text.primary'
                                    }}
                                >
                                    Описание
                                </Typography>
                                <Paper 
                                    variant="outlined" 
                                    sx={{ 
                                        p: 2, 
                                        backgroundColor: 'background.paper',
                                        borderColor: 'divider',
                                        borderRadius: 2
                                    }}
                                >
                                    <Typography 
                                        variant="body1" 
                                        sx={{ 
                                            lineHeight: 1.6,
                                            color: 'text.primary'
                                        }}
                                    >
                                        {request.description}
                                    </Typography>
                                </Paper>
                            </Box>
                            
                            {canManage && (
                                <Box sx={{ mb: 3 }}>
                                    <Typography 
                                        variant="subtitle1" 
                                        sx={{ 
                                            fontWeight: '600', 
                                            mb: 2,
                                            color: 'text.primary'
                                        }}
                                    >
                                        Управление статусом
                                    </Typography>
                                    <FormControl 
                                        size="small" 
                                        sx={{ 
                                            minWidth: 200,
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2,
                                                backgroundColor: 'background.paper'
                                            }
                                        }}
                                    >
                                        <InputLabel>Изменить статус</InputLabel>
                                        <Select 
                                            value={request.status} 
                                            label="Изменить статус" 
                                            onChange={(e) => onStatusChange(request.id, e.target.value)}
                                        >
                                            <MenuItem value="OPEN">Открыта</MenuItem>
                                            <MenuItem value="IN_PROGRESS">В работе</MenuItem>
                                            <MenuItem value="COMPLETED">Выполнена</MenuItem>
                                            <MenuItem value="CLOSED">Закрыта</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Box>
                            )}
                            
                            <Divider sx={{ my: 3 }} />
                            <CommentSection request={request} onCommentAdded={onCommentAdded} />
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
        </React.Fragment>
    );
};

// Модальное окно для создания/редактирования заявки
const RequestModal = ({ open, onClose, onSave, userUnits, request }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [unitId, setUnitId] = useState('');
    const isEditing = !!request;

    useEffect(() => {
        if (open) {
            if (isEditing) {
                setTitle(request.title || '');
                setDescription(request.description || '');
                setUnitId(request.unitId || '');
            } else {
                setTitle(''); setDescription(''); setUnitId('');
            }
        }
    }, [request, open]);

    const handleSave = () => {
        if (isEditing) {
            onSave(request.id, { title, description });
        } else {
            onSave({ title, description, unitId });
        }
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth>
            <DialogTitle>{isEditing ? 'Редактировать заявку' : 'Новая заявка'}</DialogTitle>
            <DialogContent>
                <FormControl fullWidth sx={{mt: 2}} required disabled={isEditing}>
                    <InputLabel>Объект</InputLabel>
                    <Select value={unitId} label="Объект" onChange={e => setUnitId(e.target.value)}>
                        {userUnits.map(unit => <MenuItem key={unit.id} value={unit.id}>{`${unit.address}, ${unit.apartmentNumber || 'Частный дом'}`}</MenuItem>)}
                    </Select>
                </FormControl>
                <TextField margin="dense" label="Тема заявки" fullWidth required value={title} onChange={e => setTitle(e.target.value)} />
                <TextField margin="dense" label="Опишите проблему" fullWidth multiline rows={4} required value={description} onChange={e => setDescription(e.target.value)} />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button onClick={handleSave} variant="contained" disabled={!unitId || !title || !description}>Сохранить</Button>
            </DialogActions>
        </Dialog>
    );
};

// --- ГЛАВНЫЙ КОМПОНЕНТ СТРАНИЦЫ ---
export function RequestsPage() {
    const { user: currentUser, hasRole } = useAuth();

    const [myRequests, setMyRequests] = useState([]);
    const [allRequests, setAllRequests] = useState([]);
    const [userUnits, setUserUnits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [view, setView] = useState('my');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const [modal, setModal] = useState({ open: false, data: null });

    // Ключ для localStorage.
    const LAST_VIEWED_KEY = `lastViewedRequests_${currentUser?.id}`;
    const [lastViewed, setLastViewed] = useState(() => {
        const saved = localStorage.getItem(LAST_VIEWED_KEY);
        return saved ? new Date(saved) : new Date(0);
    });

    // <-- ИЗМЕНЕНИЕ: Новое состояние для хранения ID "прочитанных" заявок
    const [manuallyReadIds, setManuallyReadIds] = useState(new Set());

    const canCreate = hasRole('ROLE_RESIDENT');
    const canManage = hasRole('ROLE_EMPLOYEE');
    const canViewAll = hasRole('ROLE_EMPLOYEE') || hasRole('ROLE_ADMIN');

    useEffect(() => {
        if (canViewAll && !canCreate) {
            setView('all');
        }
        fetchData();
        return () => {
            localStorage.setItem(LAST_VIEWED_KEY, new Date().toISOString());
        };
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const promises = [];
            if (canViewAll) promises.push(getAllRequests());
            if (canCreate) {
                promises.push(getMyRequests());
                promises.push(getMyUnits());
            }
            const results = await Promise.all(promises);
            if (canViewAll) setAllRequests(results.find(res => res.config.url.includes('/all'))?.data || []);
            if (canCreate) {
                setMyRequests(results.find(res => res.config.url.includes('/my'))?.data || []);
                setUserUnits(results.find(res => res.config.url.includes('/units'))?.data.filter(u => u.status === 'CONFIRMED') || []);
            }
        } catch (err) {
            setError('Не удалось загрузить заявки.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // <-- ИЗМЕНЕНИЕ: Функция для пометки заявки как прочитанной
    const handleMarkAsRead = (requestId) => {
        setManuallyReadIds(prevIds => {
            const newIds = new Set(prevIds);
            newIds.add(requestId);
            return newIds;
        });
    };
    
    const filteredRequests = useMemo(() => {
        let source = view === 'all' ? allRequests : myRequests;

        if (statusFilter !== 'ALL') {
            source = source.filter(req => req.status === statusFilter);
        }
        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            source = source.filter(req =>
                req.title.toLowerCase().includes(lowerSearch) ||
                req.creatorFullName.toLowerCase().includes(lowerSearch) ||
                req.unitAddress.toLowerCase().includes(lowerSearch)
            );
        }
        
        return source;
    }, [view, allRequests, myRequests, statusFilter, searchTerm]);
    
    const handleSave = async (requestData) => {
        try {
            if (modal.data?.id) {
                await updateRequest(modal.data.id, requestData);
            } else {
                await createRequest(requestData);
            }
            fetchData();
        } catch (err) { setError('Не удалось сохранить заявку.'); }
    };

    const handleStatusChange = async (requestId, newStatus) => {
        try { await updateRequestStatus(requestId, newStatus); fetchData(); } 
        catch (err) { setError('Не удалось обновить статус.'); }
    };

    const handleCancel = async (requestId) => {
        if (window.confirm('Вы уверены, что хотите отменить (удалить) эту заявку?')) {
            try { await cancelRequest(requestId); fetchData(); } 
            catch (err) { setError('Не удалось отменить заявку.'); }
        }
    };

    return (
        <Container sx={{ py: 4 }}>
            {/* УЛУЧШЕННЫЙ ЗАГОЛОВОК С КНОПКОЙ */}
            <Paper 
                sx={{ 
                    p: 4, 
                    mb: 4, 
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: '200px',
                        height: '200px',
                        background: 'rgba(255,255,255,0.1)',
                        borderRadius: '50%',
                        transform: 'translate(30%, -30%)'
                    }
                }}
            >
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    position: 'relative',
                    zIndex: 1
                }}>
                    <Box>
                        <Typography 
                            variant="h3" 
                            fontWeight="700" 
                            sx={{ 
                                mb: 1,
                                textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                            }}
                        >
                            Заявки
                        </Typography>
                        <Typography 
                            variant="h6" 
                            sx={{ 
                                opacity: 0.9,
                                fontWeight: 300
                            }}
                        >
                            Управление заявками и обращениями
                        </Typography>
                    </Box>
                    
                    {canCreate && (
                        <Button 
                            variant="contained" 
                            startIcon={<AddIcon />} 
                            onClick={() => setModal({ open: true, data: null })}
                            sx={{
                                backgroundColor: 'white',
                                color: 'primary.main',
                                px: 3,
                                py: 1.5,
                                borderRadius: 3,
                                fontWeight: '600',
                                fontSize: '1rem',
                                textTransform: 'none',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    backgroundColor: 'white',
                                    transform: 'translateY(-2px)',
                                    boxShadow: '0 6px 25px rgba(0,0,0,0.3)'
                                },
                                '& .MuiButton-startIcon': {
                                    '& svg': {
                                        fontSize: '1.5rem'
                                    }
                                }
                            }}
                        >
                            Создать заявку
                        </Button>
                    )}
                </Box>
            </Paper>
            
            {error && <Alert severity="error" sx={{mb: 2}} onClose={() => setError('')}>{error}</Alert>}

            {/* --- НОВЫЙ ИНФОРМАЦИОННЫЙ БЛОК --- */}
            {canCreate && (
                <Alert 
                    severity="info" 
                    icon={<EditIcon fontSize="inherit" />}
                    sx={{ 
                        mb: 3, 
                        borderRadius: 3,
                        boxShadow: '0 4px 12px rgba(2, 136, 209, 0.2)',
                        background: 'linear-gradient(135deg, rgba(2, 136, 209, 0.1) 0%, rgba(2, 175, 239, 0.1) 100%)',
                        border: '1px solid rgba(2, 136, 209, 0.2)'
                    }}
                >
                    <Typography fontWeight="600" gutterBottom>
                        Хотите изменить или удалить свой объект недвижимости?
                    </Typography>
                    <Typography variant="body2">
                        Для внесения изменений в данные вашего объекта (например, смена владельца, обновление площади) или для его удаления из системы, пожалуйста, <strong>создайте новую заявку</strong>. В теме заявки укажите "Редактирование объекта" или "Удаление объекта", а в описании подробно изложите необходимые изменения.
                    </Typography>
                </Alert>
            )}

            {canViewAll && canCreate && (
                <Tabs value={view} onChange={(e, newValue) => setView(newValue)} sx={{mb: 2}}>
                    <Tab label="Мои заявки" value="my" />
                    <Tab label="Все заявки" value="all" />
                </Tabs>
            )}

            <Paper sx={{p: 2, mb: 3, borderRadius: 3}}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={6}>
                        <TextField 
                            fullWidth 
                            size="small" 
                            placeholder={view === 'all' ? "Поиск по теме, автору, адресу..." : "Поиск по моим заявкам..."}
                            value={searchTerm} 
                            onChange={e => setSearchTerm(e.target.value)} 
                            InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>) }} 
                        />
                    </Grid>
                    <Grid item xs={12} md={6} sx={{display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap'}}>
                        <Chip label="Все" onClick={() => setStatusFilter('ALL')} color={statusFilter === 'ALL' ? 'primary' : 'default'} />
                        <Chip label="Открытые" onClick={() => setStatusFilter('OPEN')} color={statusFilter === 'OPEN' ? 'primary' : 'default'} />
                        <Chip label="В работе" onClick={() => setStatusFilter('IN_PROGRESS')} color={statusFilter === 'IN_PROGRESS' ? 'primary' : 'default'} />
                        <Chip label="Выполненные" onClick={() => setStatusFilter('COMPLETED')} color={statusFilter === 'COMPLETED' ? 'primary' : 'default'} />
                        <Chip label="Закрытые" onClick={() => setStatusFilter('CLOSED')} color={statusFilter === 'CLOSED' ? 'primary' : 'default'} />
                    </Grid>
                </Grid>
            </Paper>

            {loading ? <CircularProgress /> : (
                <TableContainer component={Paper} sx={{borderRadius: 3}}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell />
                                <TableCell>Дата</TableCell>
                                <TableCell>Тема</TableCell>
                                <TableCell>Автор</TableCell>
                                <TableCell>Объект</TableCell>
                                <TableCell>Статус</TableCell>
                                <TableCell align="right">Действия</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredRequests.length > 0 ? filteredRequests.map(req => {
                                const isOwner = currentUser && req.creatorId === currentUser.id;
                                const canEdit = isOwner && req.status === 'OPEN';
                                const canCancel = (isOwner || req.status === 'OPEN') || canManage;

                                // <-- ИЗМЕНЕНИЕ: Обновленная логика для определения, нужно ли подсвечивать строку
                                const isNewOrUpdated = new Date(req.updatedAt) > lastViewed;
                                const wasManuallyRead = manuallyReadIds.has(req.id);
                                const shouldHighlight = isNewOrUpdated && !wasManuallyRead;

                                return (
                                    <RequestTableRow
                                        key={req.id}
                                        request={req}
                                        isNew={shouldHighlight} // <-- Передаем итоговый флаг подсветки
                                        canManage={canManage}
                                        canEdit={canEdit}
                                        canCancel={canCancel}
                                        onStatusChange={handleStatusChange}
                                        onCancel={handleCancel}
                                        onEdit={(requestToEdit) => setModal({open: true, data: requestToEdit})}
                                        onCommentAdded={fetchData}
                                        onMarkAsRead={handleMarkAsRead} // <-- Передаем обработчик в дочерний компонент
                                    />
                                );
                            }) : (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Typography color="text.secondary" sx={{p: 3}}>Заявок, соответствующих фильтру, нет.</Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <RequestModal 
                open={modal.open} 
                onClose={() => setModal({open: false, data: null})} 
                onSave={handleSave} 
                userUnits={userUnits}
                request={modal.data}
            />
        </Container>
    );
}