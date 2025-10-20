import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, TextField, InputAdornment, IconButton,
  Chip, Tooltip, Button, Menu, MenuItem, Avatar, TableSortLabel, CircularProgress,
  Alert, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  ListItemIcon, ListItemText, Card, CardContent
} from '@mui/material';
import {
  Search as SearchIcon, FilterList as FilterIcon, Delete as DeleteIcon,
  Email as EmailIcon, Phone as PhoneIcon, Refresh as RefreshIcon, MoreVert as MoreVertIcon,
  Block as BlockIcon, CheckCircle as CheckCircleIcon, AdminPanelSettings as AdminIcon,
  PersonRemove as PersonRemoveIcon, People as PeopleIcon
} from '@mui/icons-material';
import { getAllUsers, deleteUser, enableUser, disableUser, grantAdmin, revokeAdmin } from '../../shared/api/users';
import { useAuth } from '../../shared/hooks/useAuth';
import StyledBadge from '../../shared/components/StyledBadge/StyledBadge';
import { useActivity } from '../../shared/context/ActivityContext';

// Функция для перевода системных имен ролей в человекочитаемые
const translateRole = (roleName) => {
  switch (roleName) {
    case 'ROLE_ADMIN': return 'Администратор';
    case 'ROLE_RESIDENT': return 'Жилец';
    default: return roleName;
  }
};

// Компонент для меню действий
const UserActionsMenu = ({ user, currentUser, onAction }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleAction = (action) => {
    onAction(action, user);
    handleClose();
  };

  const isUserAdmin = user.roles.includes('ROLE_ADMIN');

  // Нельзя выполнять действия над самим собой
  if (currentUser?.id === user.id) {
    return null;
  }

  return (
    <>
      <Tooltip title="Действия">
        <IconButton 
          onClick={handleClick}
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.6)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            '&:hover': {
              backgroundColor: 'white',
              transform: 'translateY(-2px)',
              boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
            },
            transition: 'all 0.3s ease',
          }}
        >
          <MoreVertIcon sx={{ color: '#1976d2' }} />
        </IconButton>
      </Tooltip>
      <Menu 
        anchorEl={anchorEl} 
        open={open} 
        onClose={handleClose}
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: '0 8px 32px rgba(33, 150, 243, 0.2)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
          }
        }}
      >
        {user.enabled ? (
          <MenuItem onClick={() => handleAction('disable')}>
            <ListItemIcon><BlockIcon fontSize="small" color="warning" /></ListItemIcon>
            <ListItemText>Заблокировать</ListItemText>
          </MenuItem>
        ) : (
          <MenuItem onClick={() => handleAction('enable')}>
            <ListItemIcon><CheckCircleIcon fontSize="small" color="success" /></ListItemIcon>
            <ListItemText>Разблокировать</ListItemText>
          </MenuItem>
        )}
        {isUserAdmin ? (
          <MenuItem onClick={() => handleAction('revokeAdmin')}>
            <ListItemIcon><PersonRemoveIcon fontSize="small" color="primary" /></ListItemIcon>
            <ListItemText>Снять права админа</ListItemText>
          </MenuItem>
        ) : (
          <MenuItem onClick={() => handleAction('grantAdmin')}>
            <ListItemIcon><AdminIcon fontSize="small" color="primary" /></ListItemIcon>
            <ListItemText>Назначить админом</ListItemText>
          </MenuItem>
        )}
        <MenuItem onClick={() => handleAction('delete')} sx={{ color: 'error.main' }}>
          <ListItemIcon><DeleteIcon fontSize="small" color="error" /></ListItemIcon>
          <ListItemText>Удалить</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

export function UsersPage() {
  const navigate = useNavigate();
  const { user: currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [dialog, setDialog] = useState({ open: false, user: null, action: '' });
  const [currentFilter, setCurrentFilter] = useState('all');
  const activityStatus = useActivity();

  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('fullName');

  const columns = [
    { id: 'avatar', label: '', minWidth: 60, sortable: false },
    { id: 'fullName', label: 'Имя', minWidth: 170, sortable: true },
    { id: 'email', label: 'Email', minWidth: 200, sortable: true },
    { id: 'phone', label: 'Телефон', minWidth: 150, sortable: true },
    { id: 'roles', label: 'Роли', minWidth: 150, sortable: false },
    { id: 'status', label: 'Статус', minWidth: 120, sortable: false },
    { id: 'actions', label: 'Действия', minWidth: 100, align: 'right', sortable: false }
  ];

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    } else {
      setError("Доступ запрещен.");
      setLoading(false);
    }
  }, [isAdmin]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleAction = async (action, user) => {
    if (action === 'delete') {
      setDialog({ open: true, user, action: 'delete' });
      return;
    }
    try {
      switch (action) {
        case 'enable': await enableUser(user.id); break;
        case 'disable': await disableUser(user.id); break;
        case 'grantAdmin': await grantAdmin(user.id); break;
        case 'revokeAdmin': await revokeAdmin(user.id); break;
        default: break;
      }
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || err.message || `Ошибка: ${action}`);
    }
  };

  const handleDeleteConfirm = async () => {
    const { user } = dialog;
    if (!user) return;
    try {
      await deleteUser(user.id);
      fetchUsers();
    } catch (err) {
      setError(err.message || "Ошибка при удалении");
    } finally {
      setDialog({ open: false, user: null, action: '' });
    }
  };

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const descendingComparator = (a, b, orderBy) => {
    if (b[orderBy] < a[orderBy]) return -1;
    if (b[orderBy] > a[orderBy]) return 1;
    return 0;
  };

  const getComparator = (order, orderBy) => {
    return order === 'desc'
      ? (a, b) => descendingComparator(a, b, orderBy)
      : (a, b) => -descendingComparator(a, b, orderBy);
  };

  const stableSort = (array, comparator) => {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
      const order = comparator(a[0], b[0]);
      if (order !== 0) return order;
      return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
  };

  const filteredUsers = users.filter(user => {
    const roleFilterPassed = 
      currentFilter === 'all' ||
      (currentFilter === 'admins' && user.roles.includes('ROLE_ADMIN')) ||
      (currentFilter === 'users' && !user.roles.includes('ROLE_ADMIN'));
    
    const searchLower = searchTerm.toLowerCase();
    const searchPassed = 
      user.fullName?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user.phone?.toLowerCase().includes(searchLower) ||
      user.username?.toLowerCase().includes(searchLower);
    
    return roleFilterPassed && searchPassed;
  });

  const sortedUsers = stableSort(filteredUsers, getComparator(order, orderBy));

  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 

        sx={{
          
        }}
      >
        <CircularProgress 
          size={60} 
          sx={{ 
            color: '#1976d2',
            animation: 'pulse 2s ease-in-out infinite',
            '@keyframes pulse': {
              '0%': { transform: 'scale(1)', opacity: 1 },
              '50%': { transform: 'scale(1.1)', opacity: 0.7 },
              '100%': { transform: 'scale(1)', opacity: 1 },
            }
          }} 
        />
      </Box>
    );
  }

  if (!isAdmin) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 50%, #90caf9 100%)',
          py: 4,
        }}
      >
        <Container maxWidth="md">
          <Alert 
            severity="error" 
            sx={{ 
              borderRadius: 3,
              border: '1px solid rgba(211, 47, 47, 0.3)',
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(10px)',
            }}
          >
            {error}
          </Alert>
        </Container>
      </Box>
    );
  }

  return (
    <Box
      sx={{

        py: 4,
      }}
    >
      <Container maxWidth="xl">
        {/* Заголовок и статистика */}
        <Box display="flex" alignItems="center" mb={4} gap={3}>
          <Box
            sx={{
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              borderRadius: '50%',
              p: 2,
              border: '1px solid rgba(255, 255, 255, 0.9)',
              boxShadow: '0 4px 20px rgba(33, 150, 243, 0.15)',
            }}
          >
            <PeopleIcon sx={{ fontSize: 40, color: '#1976d2' }} />
          </Box>
          <Box>
            <Typography 
              variant="h3" 
              component="h1" 
              sx={{ 
                color: '#1565c0',
                fontWeight: 'bold',
                textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                mb: 1,
              }}
            >
              Пользователи
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                color: '#1976d2',
                opacity: 0.8,
              }}
            >
              Всего пользователей: {users.length}
            </Typography>
          </Box>
        </Box>

        {error && (
          <Alert 
            severity="error" 
            onClose={() => setError(null)}
            sx={{ 
              mb: 3,
              borderRadius: 3,
              border: '1px solid rgba(211, 47, 47, 0.3)',
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(10px)',
            }}
          >
            {error}
          </Alert>
        )}

        <Paper
          sx={{
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            borderRadius: 3,
            boxShadow: '0 8px 32px rgba(33, 150, 243, 0.2)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #42a5f5, #1976d2, #1565c0)',
            }
          }}
        >
          {/* Панель поиска и фильтров */}
          <Box p={3} display="flex" justifyContent="space-between" alignItems="center" gap={2}>
            <TextField
              variant="outlined"
              size="small"
              placeholder="Поиск по имени, email или телефону..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#1976d2' }} />
                  </InputAdornment>
                ),
                sx: {
                  borderRadius: 2,
                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  width: 400,
                  '&:hover fieldset': {
                    borderColor: '#42a5f5',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#1976d2',
                    borderWidth: '2px',
                  },
                }
              }}
            />
            
            <Box display="flex" gap={1}>
              <Tooltip title="Обновить данные">
                <IconButton 
                  onClick={fetchUsers}
                  sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.8)',
                    '&:hover': {
                      backgroundColor: 'white',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  <RefreshIcon sx={{ color: '#1976d2' }} />
                </IconButton>
              </Tooltip>

              <Tooltip title="Фильтры">
                <IconButton 
                  onClick={(e) => setFilterAnchorEl(e.currentTarget)}
                  sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.8)',
                    '&:hover': {
                      backgroundColor: 'white',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  <FilterIcon sx={{ color: '#1976d2' }} />
                </IconButton>
              </Tooltip>
            </Box>

            <Menu 
              anchorEl={filterAnchorEl} 
              open={Boolean(filterAnchorEl)} 
              onClose={() => setFilterAnchorEl(null)}
              PaperProps={{
                sx: {
                  borderRadius: 2,
                  boxShadow: '0 8px 32px rgba(33, 150, 243, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.8)',
                }
              }}
            >
              <MenuItem 
                onClick={() => { setCurrentFilter('all'); setFilterAnchorEl(null); }} 
                selected={currentFilter === 'all'}
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                  }
                }}
              >
                Все пользователи
              </MenuItem>
              <MenuItem 
                onClick={() => { setCurrentFilter('admins'); setFilterAnchorEl(null); }} 
                selected={currentFilter === 'admins'}
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                  }
                }}
              >
                Только администраторы
              </MenuItem>
              <MenuItem 
                onClick={() => { setCurrentFilter('users'); setFilterAnchorEl(null); }} 
                selected={currentFilter === 'users'}
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                  }
                }}
              >
                Только жильцы
              </MenuItem>
            </Menu>
          </Box>

          <TableContainer>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  {columns.map(column => (
                    <TableCell 
                      key={column.id} 
                      style={{ minWidth: column.minWidth }} 
                      align={column.align}
                      sortDirection={orderBy === column.id ? order : false}
                      sx={{
                        backgroundColor: 'rgba(33, 150, 243, 0.1)',
                        borderBottom: '2px solid rgba(33, 150, 243, 0.2)',
                        color: '#1565c0',
                        fontWeight: 'bold',
                        fontSize: '1rem',
                      }}
                    >
                      {column.sortable ? (
                        <TableSortLabel 
                          active={orderBy === column.id}
                          direction={orderBy === column.id ? order : 'asc'}
                          onClick={() => handleRequestSort(column.id)}
                          sx={{
                            '&:hover': {
                              color: '#0d47a1',
                            },
                            '&.Mui-active': {
                              color: '#1565c0',
                            }
                          }}
                        >
                          {column.label}
                        </TableSortLabel>
                      ) : (
                        column.label
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map(user => {
                  const displayStatus = currentUser?.id === user.id ? activityStatus : 'offline';
                  return (
                    <TableRow 
                      hover 
                      key={user.id} 
                      sx={{ 
                        bgcolor: !user.enabled ? 'rgba(0, 0, 0, 0.04)' : 'inherit',
                        '&:hover': {
                          backgroundColor: 'rgba(33, 150, 243, 0.05)',
                        }
                      }}
                    >
                      <TableCell>
                        <StyledBadge
                          overlap="circular"
                          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                          variant="dot"
                          status={displayStatus}
                          invisible={!user.enabled}
                        >
                          <Avatar 
                            src={user.avatarUrl ? `http://localhost:8080${user.avatarUrl}` : undefined} 
                            sx={{ 
                              width: 50, 
                              height: 50,
                              border: '2px solid white',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                              opacity: !user.enabled ? 0.5 : 1 
                            }}
                          >
                            {user.fullName?.charAt(0)}
                          </Avatar>
                        </StyledBadge>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight="600" sx={{ opacity: !user.enabled ? 0.5 : 1, color: '#1565c0' }}>
                          {user.fullName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#1976d2', opacity: 0.7 }}>
                          @{user.username}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <EmailIcon sx={{ fontSize: 16, color: '#1976d2', opacity: 0.7 }} />
                          <Typography sx={{ opacity: !user.enabled ? 0.5 : 1, color: '#1976d2' }}>
                            {user.email}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <PhoneIcon sx={{ fontSize: 16, color: '#1976d2', opacity: 0.7 }} />
                          <Typography sx={{ opacity: !user.enabled ? 0.5 : 1, color: '#1976d2' }}>
                            {user.phone || 'Не указан'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={0.5} flexWrap="wrap">
                          {user.roles?.map(role => (
                            <Chip 
                              key={role} 
                              label={translateRole(role)} 
                              size="small" 
                              color={role === 'ROLE_ADMIN' ? 'primary' : 'default'}
                              variant="outlined"
                              sx={{
                                borderWidth: '2px',
                                fontWeight: 600,
                              }}
                            />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {user.enabled ? (
                          <Chip 
                            label="Активен" 
                            color="success" 
                            size="small" 
                            variant="outlined"
                            sx={{
                              borderWidth: '2px',
                              fontWeight: 600,
                            }}
                          />
                        ) : (
                          <Chip 
                            label="Заблокирован" 
                            color="error" 
                            size="small" 
                            variant="outlined"
                            sx={{
                              borderWidth: '2px',
                              fontWeight: 600,
                            }}
                          />
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <UserActionsMenu user={user} currentUser={currentUser} onAction={handleAction} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[10, 25, 50, 100]}
            component="div"
            count={filteredUsers.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, p) => setPage(p)}
            onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0); }}
            labelRowsPerPage="Строк на странице:"
            sx={{
              borderTop: '1px solid rgba(33, 150, 243, 0.2)',
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                color: '#1976d2',
                fontWeight: 500,
              }
            }}
          />
        </Paper>

        {/* Диалог подтверждения удаления */}
        <Dialog 
          open={dialog.action === 'delete'} 
          onClose={() => setDialog({ open: false, user: null, action: '' })}
          PaperProps={{
            sx: {
              borderRadius: 3,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.8)',
              boxShadow: '0 8px 32px rgba(33, 150, 243, 0.2)',
            }
          }}
        >
          <DialogTitle sx={{ color: '#1565c0', fontWeight: 'bold', borderBottom: '1px solid rgba(33, 150, 243, 0.2)' }}>
            Подтверждение удаления
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ color: '#1976d2', mt: 2 }}>
              Вы уверены, что хотите удалить пользователя <strong>{dialog.user?.fullName}</strong>?
              <br />
              <Typography variant="caption" sx={{ color: 'error.main' }}>
                Это действие нельзя отменить!
              </Typography>
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <Button 
              onClick={() => setDialog({ open: false, user: null, action: '' })}
              sx={{
                borderRadius: '25px',
                px: 3,
                fontWeight: 600,
                textTransform: 'none',
                border: '2px solid #1976d2',
                color: '#1976d2',
                '&:hover': {
                  backgroundColor: 'rgba(25, 118, 210, 0.04)',
                  border: '2px solid #1565c0',
                },
              }}
            >
              Отмена
            </Button>
            <Button 
              onClick={handleDeleteConfirm} 
              color="error"
              autoFocus
              sx={{
                borderRadius: '25px',
                px: 3,
                fontWeight: 600,
                textTransform: 'none',
                background: 'linear-gradient(135deg, #d32f2f 0%, #b71c1c 100%)',
                boxShadow: '0 4px 15px rgba(211, 47, 47, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #b71c1c 0%, #7f0000 100%)',
                  transform: 'translateY(-1px)',
                  boxShadow: '0 6px 20px rgba(211, 47, 47, 0.5)',
                },
              }}
            >
              Удалить
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}