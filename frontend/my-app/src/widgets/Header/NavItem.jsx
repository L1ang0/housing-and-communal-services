import React, { useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button, Paper, MenuItem, ListItemIcon, Box, Collapse, Typography } from '@mui/material';
import { KeyboardArrowDown as KeyboardArrowDownIcon } from '@mui/icons-material';
import { useOnClickOutside } from '../../shared/hooks/useOnClickOutside';

export const NavItem = ({ item }) => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef();
  const [hoveredItem, setHoveredItem] = useState(null);

  const hasChildren = item.children && item.children.length > 0;

  useOnClickOutside(ref, () => setOpen(false));

  const isParentActive = hasChildren && item.children.some(child => location.pathname === child.path);
  const isActive = location.pathname === item.path || isParentActive;

  const handleClick = () => {
    if (hasChildren) {
      setOpen(prev => !prev);
    }
    // Если дочерних элементов нет, функция ничего не делает, и Link работает как обычно
  };

  return (
    <Box sx={{ position: 'relative' }} ref={ref}>
      <Button
        component={hasChildren ? 'button' : Link}
        to={item.path}
        onClick={handleClick}
        endIcon={hasChildren && <KeyboardArrowDownIcon sx={{ 
          transform: open ? 'rotate(180deg)' : 'none', 
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          fontSize: '19px'
        }} />}
        startIcon={React.cloneElement(item.icon, { 
          sx: { fontSize: { md: '17px', lg: '19px', xl: '21px' } } 
        })}
        variant={isActive ? "contained" : "text"}
        color="inherit"
        sx={{
          borderRadius: '19px', textTransform: 'none', fontWeight: 600,
          px: { md: 1.8, lg: 2.0 }, py: { md: 0.7, lg: 0.65 },
          minWidth: 'auto', fontSize: { md: '0.78rem', lg: '0.93rem', xl: '0.89rem' },
          color: isActive ? '#1976d2' : 'white',
          backgroundColor: isActive ? 'white' : 'transparent',
          boxShadow: isActive ? '0 4px 12px rgba(0, 0, 0, 0.15)' : 'none',
          '&:hover': {
            backgroundColor: isActive ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.15)',
            transform: 'translateY(-2px)',
            boxShadow: isActive ? '0 6px 20px rgba(0, 0, 0, 0.2)' : '0 4px 15px rgba(255, 255, 255, 0.2)',
          },
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative', overflow: 'hidden',
          '&::before': {
            content: '""', position: 'absolute', top: 0, left: '-100%',
            width: '100%', height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
            transition: 'left 0.5s ease',
          },
          '&:hover::before': { left: '100%' }
        }}
      >
        {item.name}
      </Button>

      {/* ОПТИМАЛЬНЫЙ ВЫПАДАЮЩИЙ СПИСОК */}
      {hasChildren && (
        <Collapse 
          in={open} 
          timeout={300}
          sx={{
            position: 'absolute',
            top: '100%',
            left: '50%', // Центрируем выпадающий список
            transform: 'translateX(-50%)', // Центрируем выпадающий список
            zIndex: 1200,
            minWidth: '220px', // Оптимальная ширина
          }}
        >
          <Paper
            sx={{
              borderRadius: '18px',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.98) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.3)',
              boxShadow: `
                0 22px 45px -12px rgba(0, 0, 0, 0.22),
                0 0 0 1px rgba(255,255,255,0.1),
                inset 0 1px 0 rgba(255,255,255,0.4)
              `,
              overflow: 'hidden',
              mt: 1.3,
              p: 1,
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '2px',
                background: 'linear-gradient(90deg, #1976d2, #2196f3, #21cbf3)',
                borderRadius: '9px 9px 0 0',
              }
            }}
          >
            {/* Декоративные элементы */}
            <Box sx={{
              position: 'absolute',
              top: -18,
              right: -18,
              width: 50,
              height: 50,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(33, 150, 243, 0.1) 0%, transparent 50%)',
              zIndex: 0
            }} />
            
            <Box sx={{
              position: 'absolute',
              bottom: -9,
              left: -9,
              width: 35,
              height: 35,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.06) 0%, transparent 50%)',
              zIndex: 0
            }} />

            {item.children?.map((child, index) => {
              const isChildActive = location.pathname === child.path;
              const isHovered = hoveredItem === index;
              
              return (
                <MenuItem 
                  key={child.path} 
                  component={Link} 
                  to={child.path} 
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setHoveredItem(index)}
                  onMouseLeave={() => setHoveredItem(null)}
                  sx={{
                    position: 'relative',
                    borderRadius: '13px',
                    py: 1.4,
                    px: 2,
                    mb: 0.4,
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    background: isChildActive 
                      ? 'linear-gradient(135deg, rgba(25, 118, 210, 0.12) 0%, rgba(25, 118, 210, 0.08) 100%)'
                      : isHovered
                      ? 'linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(25, 118, 210, 0.04) 100%)'
                      : 'transparent',
                    border: isChildActive 
                      ? '1.3px solid rgba(25, 118, 210, 0.3)'
                      : isHovered
                      ? '1px solid rgba(25, 118, 210, 0.18)'
                      : '1px solid transparent',
                    transform: isHovered ? 'translateX(6px) scale(1.02)' : 'translateX(0) scale(1)',
                    overflow: 'hidden',
                    minHeight: '48px',
                    '&:last-of-type': { mb: 0 },
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      left: 0,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '3px',
                      height: isHovered || isChildActive ? '22px' : '0px',
                      background: 'linear-gradient(135deg, #1976d2, #2196f3)',
                      borderRadius: '0 3px 3px 0',
                      transition: 'all 0.25s ease',
                      opacity: isHovered || isChildActive ? 1 : 0
                    },
                    '&:hover': {
                      boxShadow: '0 7px 22px rgba(25, 118, 210, 0.15)',
                    }
                  }}
                >
                  {isChildActive && (
                    <Box sx={{
                      position: 'absolute',
                      top: 7,
                      right: 7,
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: '#1976d2',
                      animation: 'pulse 2s infinite',
                    }} />
                  )}

                  <ListItemIcon sx={{ 
                    minWidth: 36,
                    color: isChildActive ? '#1976d2' : isHovered ? '#1976d2' : 'text.secondary',
                    transition: 'all 0.25s ease',
                    transform: isHovered ? 'scale(1.08)' : 'scale(1)'
                  }}>
                    {child.icon && React.cloneElement(child.icon, {
                      sx: { fontSize: '20px' }
                    })}
                  </ListItemIcon>
                  
                  <Box sx={{ 
                    flex: 1, 
                    position: 'relative', 
                    zIndex: 1,
                    minWidth: 0
                  }}>
                    <Typography 
                      variant="body2" 
                      fontWeight={isChildActive ? 600 : 500}
                      sx={{
                        color: isChildActive ? '#1976d2' : 'text.primary',
                        background: isHovered && !isChildActive 
                          ? 'linear-gradient(45deg, #1976d2, #2196f3)'
                          : 'none',
                        backgroundClip: isHovered && !isChildActive ? 'text' : 'none',
                        WebkitBackgroundClip: isHovered && !isChildActive ? 'text' : 'none',
                        color: isHovered && !isChildActive ? 'transparent' : 'inherit',
                        transition: 'all 0.25s ease',
                        fontSize: '0.9rem',
                        lineHeight: 1.3
                      }}
                    >
                      {child.name}
                    </Typography>
                    
                    {child.description && (
                      <Typography 
                        variant="caption" 
                        color="text.secondary"
                        sx={{ 
                          display: 'block',
                          mt: 0.4,
                          opacity: isHovered ? 0.8 : 0.6,
                          transition: 'opacity 0.25s ease',
                          fontSize: '0.75rem',
                          lineHeight: 1.2
                        }}
                      >
                        {child.description}
                      </Typography>
                    )}
                  </Box>

                  <Box sx={{
                    opacity: isHovered ? 1 : 0,
                    transform: isHovered ? 'translateX(0)' : 'translateX(-8px)',
                    transition: 'all 0.25s ease',
                    color: '#1976d2',
                    ml: 1,
                    fontSize: '15px'
                  }}>
                    →
                  </Box>
                </MenuItem>
              );
            })}
          </Paper>
        </Collapse>
      )}
    </Box>
  );
};