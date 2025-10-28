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

// Компонент для одной карточки заявки
const RequestCard = ({ request, canManage, canCancel, canEdit, onStatusChange, onCancel, onEdit, onCommentAdded }) => {
    const [expanded, setExpanded] = useState(false);
    const statusMap = { OPEN: { label: 'Открыта' }, IN_PROGRESS: { label: 'В работе' }, COMPLETED: { label: 'Выполнена' }, CLOSED: { label: 'Закрыта' } };
    return (
        <Card sx={{mb: 2, borderRadius: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.08)'}}>
            <CardContent>
                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <Typography variant="h6">{request.title}</Typography>
                    <StatusChip status={request.status} />
                </Box>
                <Typography variant="body2" color="text.secondary">Объект: {request.unitAddress}</Typography>
                <Typography variant="body2" color="text.secondary">Автор: {request.creatorFullName}</Typography>
                {request.assigneeFullName && <Typography variant="body2" color="text.secondary">Исполнитель: {request.assigneeFullName}</Typography>}
                <Typography variant="body2" color="text.secondary">Создана: {new Date(request.createdAt).toLocaleString('ru-RU')}</Typography>
                <Typography sx={{mt: 2}}>{request.description}</Typography>
            </CardContent>
            <Collapse in={expanded} timeout="auto" unmountOnExit>
                <CardContent sx={{pt: 0}}><Divider /><CommentSection request={request} onCommentAdded={onCommentAdded} /></CardContent>
            </Collapse>
            <CardActions sx={{justifyContent: 'space-between'}}>
                <Button onClick={() => setExpanded(!expanded)} startIcon={<ChatIcon />} size="small">Комментарии ({request.comments?.length || 0})</Button>
                <Box sx={{display: 'flex', gap: 1}}>
                    {canEdit && <Button color="primary" size="small" startIcon={<EditIcon />} onClick={() => onEdit(request)}>Редактировать</Button>}
                    {canCancel && <Button color="error" size="small" startIcon={<DeleteIcon />} onClick={() => onCancel(request.id)}>Отменить</Button>}
                    {canManage && (
                        <FormControl size="small" sx={{minWidth: 140}}>
                            <InputLabel>Статус</InputLabel>
                            <Select value={request.status} label="Статус" onChange={(e) => onStatusChange(request.id, e.target.value)}>
                                {Object.keys(statusMap).map(statusKey => (<MenuItem key={statusKey} value={statusKey}>{statusMap[statusKey].label}</MenuItem>))}
                            </Select>
                        </FormControl>
                    )}
                </Box>
            </CardActions>
        </Card>
    );
};

const RequestTableRow = ({ request, canManage, canEdit, canCancel, onStatusChange, onCancel, onEdit, onCommentAdded }) => {
    const [open, setOpen] = useState(false); // Состояние для раскрытия этой конкретной строки

    return (
        <React.Fragment>
            {/* Основная видимая строка */}
            <TableRow hover sx={{ '& > *': { borderBottom: 'unset' } }}>
                <TableCell sx={{width: '5%'}}>
                    <IconButton aria-label="expand row" size="small" onClick={() => setOpen(!open)}>
                        <ExpandMoreIcon sx={{transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s'}}/>
                    </IconButton>
                </TableCell>
                <TableCell>{new Date(request.createdAt).toLocaleDateString('ru-RU')}</TableCell>
                <TableCell><Tooltip title={request.title}><Typography noWrap maxWidth={150}>{request.title}</Typography></Tooltip></TableCell>
                <TableCell>{request.creatorFullName}</TableCell>
                <TableCell>{request.unitAddress}</TableCell>
                <TableCell><StatusChip status={request.status} /></TableCell>
                <TableCell align="right">
                    <Box sx={{display: 'flex', gap: 0.5, justifyContent: 'flex-end'}}>
                        {canEdit && <Tooltip title="Редактировать"><IconButton size="small" onClick={() => onEdit(request)}><EditIcon /></IconButton></Tooltip>}
                        {canCancel && <Tooltip title="Отменить"><IconButton size="small" onClick={() => onCancel(request.id)}><DeleteIcon color="error" /></IconButton></Tooltip>}
                    </Box>
                </TableCell>
            </TableRow>
            
            {/* Скрытая строка с деталями, которая раскрывается */}
            <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={7}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 2, p: 2, backgroundColor: '#f9f9f9', borderRadius: 2 }}>
                            <Typography variant="h6" gutterBottom component="div">Детали заявки</Typography>
                            <Typography paragraph><strong>Описание:</strong> {request.description}</Typography>
                            
                            {canManage && (
                                <FormControl size="small" sx={{minWidth: 160, mt: 1, mb: 2}}>
                                    <InputLabel>Изменить статус</InputLabel>
                                    <Select value={request.status} label="Изменить статус" onChange={(e) => onStatusChange(request.id, e.target.value)}>
                                        <MenuItem value="OPEN">Открыта</MenuItem>
                                        <MenuItem value="IN_PROGRESS">В работу</MenuItem>
                                        <MenuItem value="COMPLETED">Выполнена</MenuItem>
                                        <MenuItem value="CLOSED">Закрыта</MenuItem>
                                    </Select>
                                </FormControl>
                            )}
                            
                            <Divider />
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
                        {userUnits.map(unit => <MenuItem key={unit.id} value={unit.id}>{unit.address}, {unit.apartmentNumber || 'Частный дом'}</MenuItem>)}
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
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('createdAt');
    
    const [modal, setModal] = useState({ open: false, data: null }); // Единое состояние для модалки

    const canCreate = hasRole('ROLE_RESIDENT');
    const canManage = hasRole('ROLE_EMPLOYEE');
    const canViewAll = hasRole('ROLE_EMPLOYEE') || hasRole('ROLE_ADMIN');

    useEffect(() => {
        if (canViewAll && !canCreate) {
            setView('all');
        }
        fetchData();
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
    
    const sortedAndFilteredRequests = useMemo(() => {
        const source = view === 'all' ? allRequests : myRequests;
        
        // Фильтрация
        let filtered = source;
        if (statusFilter !== 'ALL') {
            filtered = filtered.filter(req => req.status === statusFilter);
        }
        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            filtered = filtered.filter(req => 
                req.title.toLowerCase().includes(lowerSearch) ||
                req.creatorFullName.toLowerCase().includes(lowerSearch) ||
                req.unitAddress.toLowerCase().includes(lowerSearch)
            );
        }

        // Сортировка
        filtered.sort((a, b) => {
            let aValue = a[orderBy];
            let bValue = b[orderBy];
            
            // Для сортировки по пользователю
            if (orderBy === 'creatorFullName') {
                aValue = a.creatorFullName;
                bValue = b.creatorFullName;
            }

            if (aValue < bValue) return order === 'asc' ? -1 : 1;
            if (aValue > bValue) return order === 'asc' ? 1 : -1;
            return 0;
        });

        return filtered;
    }, [view, allRequests, myRequests, statusFilter, searchTerm, order, orderBy]);

    const handleSortRequest = (property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const filteredRequests = useMemo(() => {
        const source = view === 'all' ? allRequests : myRequests;
        if (statusFilter === 'ALL') return source;
        return source.filter(req => req.status === statusFilter);
    }, [view, statusFilter, allRequests, myRequests]);
    
    const handleSave = async (requestData) => {
        try {
            if (modal.data?.id) { // Если есть ID, значит редактируем
                await updateRequest(modal.data.id, requestData);
            } else { // Иначе создаем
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
        <Container sx={{py: 4}}>
            <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4}}>
                <Typography variant="h4" fontWeight="bold">Заявки</Typography>
                {canCreate && (
                    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setModal({open: true, data: null})}>
                        Создать заявку
                    </Button>
                )}
            </Box>
            
            {error && <Alert severity="error" sx={{mb: 2}} onClose={() => setError('')}>{error}</Alert>}
    
            {/* Вкладки для переключения вида (если у пользователя есть обе роли) */}
            {canViewAll && canCreate && (
                <Tabs value={view} onChange={(e, newValue) => setView(newValue)} sx={{mb: 2}}>
                    <Tab label="Мои заявки" value="my" />
                    <Tab label="Все заявки" value="all" />
                </Tabs>
            )}
    
            {/* Панель фильтров и поиска (появляется для любого вида) */}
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
                // --- НАЧАЛО ИЗМЕНЕНИЙ В РЕНДЕРИНГЕ ---
                <TableContainer component={Paper} sx={{borderRadius: 3}}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell /> {/* Пустая ячейка для стрелки */}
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
                                // Сотрудник теперь тоже может отменять любую заявку
                                const canCancel = (isOwner && req.status === 'OPEN') || canManage;
                                return (
                                    <RequestTableRow
                                        key={req.id}
                                        request={req}
                                        canManage={canManage}
                                        canEdit={canEdit}
                                        canCancel={canCancel}
                                        onStatusChange={handleStatusChange}
                                        onCancel={handleCancel}
                                        onEdit={(requestToEdit) => setModal({open: true, data: requestToEdit})}
                                        onCommentAdded={fetchData}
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
                // --- КОНЕЦ ИЗМЕНЕНИЙ В РЕНДЕРИНГЕ ---
            )}

            <RequestModal open={modal.open} onClose={() => setModal({open: false, data: null})} onSave={handleSave} userUnits={userUnits} request={modal.data} />
        </Container>
    );
}