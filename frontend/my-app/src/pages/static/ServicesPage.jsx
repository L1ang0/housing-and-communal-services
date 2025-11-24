import React from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Card, 
  CardContent,
  Button,
  Container,
  useTheme,
  useMediaQuery,
  Paper,
  Divider
} from '@mui/material';
import {
  WaterDrop as WaterDropIcon,
  ElectricBolt as ElectricBoltIcon,
  LocalFireDepartment as LocalFireDepartmentIcon,
  Thermostat as ThermostatIcon,
  Plumbing as PlumbingIcon,
  ElectricalServices as ElectricalServicesIcon,
  Delete as DeleteIcon,
  CleaningServices as CleaningServicesIcon,
  ArrowForward as ArrowForwardIcon,
  DesignServices as DesignServicesIcon,
  ReceiptLong as ReceiptLongIcon,
  CreditCard as CreditCardIcon,
  TrendingUp as TrendingUpIcon,
  Rule as RuleIcon,
  AddTask as AddTaskIcon,
  NotificationsActive as NotificationsActiveIcon,
  DoneAll as DoneAllIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export function ServicesPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();

  const services = [
    { icon: <WaterDropIcon />, title: "Водоснабжение", description: "Подача холодной и горячей воды, учет по счетчикам.", color: "#0288d1" },
    { icon: <ElectricBoltIcon />, title: "Электроснабжение", description: "Бесперебойная подача электроэнергии, обслуживание сетей.", color: "#fbc02d" },
    { icon: <LocalFireDepartmentIcon />, title: "Газоснабжение", description: "Безопасная подача газа, проверка оборудования.", color: "#d32f2f" },
    { icon: <ThermostatIcon />, title: "Отопление", description: "Обеспечение комфортной температуры в отопительный сезон.", color: "#e64a19" },
    { icon: <PlumbingIcon />, title: "Сантехнические работы", description: "Вызов сантехника, устранение протечек, ремонт оборудования.", color: "#512da8" },
    { icon: <ElectricalServicesIcon />, title: "Электромонтаж", description: "Вызов электрика, замена розеток, монтаж освещения.", color: "#00796b" },
    { icon: <DeleteIcon />, title: "Вывоз мусора", description: "Регулярный вывоз ТБО, поддержание чистоты площадок.", color: "#388e3c" },
    { icon: <CleaningServicesIcon />, title: "Уборка подъездов", description: "Поддержание чистоты и порядка в местах общего пользования.", color: "#616161" }
  ];

  const processSteps = [
    { icon: <AddTaskIcon />, title: "1. Создайте заявку", description: "Выберите нужную услугу и опишите вашу проблему в приложении." },
    { icon: <NotificationsActiveIcon />, title: "2. Получите уведомление", description: "Мы оповестим вас, когда специалист примет заявку в работу." },
    { icon: <DoneAllIcon />, title: "3. Подтвердите выполнение", description: "После выполнения работ оцените качество и закройте заявку." },
  ];

  return (
    <Box
      sx={{
        width: '100vw', position: 'relative', left: '50%', right: '50%',
        marginLeft: '-50vw', marginRight: '-50vw',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #e9edf2 100%)',
        py: { xs: 4, md: 8 },
      }}
    >
      <Container maxWidth="lg">
        {/* Заголовок */}
        <Box textAlign="center" mb={8} /* ... */ >
          <DesignServicesIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
          <Typography variant={isMobile ? "h3" : "h2"} component="h1" sx={{ fontWeight: 'bold', mb: 2, color: 'text.primary' }}>
            Наши Услуги
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.secondary', maxWidth: '700px', margin: '0 auto' }}>
            Мы предоставляем полный спектр услуг для комфортной и безопасной жизни в вашем доме.
          </Typography>
        </Box>

        {/* Сетка с карточками услуг */}
        <Grid container spacing={4}>
          {services.map((service, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
              <Card
                sx={{
                    width: {
                        xs: '80vw',   // 90% ширины viewport на телефонах
                        sm: '80vw',   // 80% на планшетах
                        md: '300px',  // фиксированная на ноутбуках
                        lg: '350px'   // фиксированная на больших экранах
                      },
                      minHeight: {
                        xs: '180px',
                        sm: '200px',
                        md: '240px',
                        lg: '260px'
                      },

                  display: 'flex', flexDirection: 'column', borderRadius: 4,
                  boxShadow: '0 16px 40px rgba(0, 0, 0, 0.05)',
                  transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden',
                  '&:hover': { transform: 'translateY(-10px)', boxShadow: '0 24px 50px rgba(0, 0, 0, 0.1)' },
                  '&::before': { content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: '5px', background: service.color }
                }}
              >
                <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <Box sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 64, height: 64, backgroundColor: `${service.color}1A`, borderRadius: '50%', mb: 2.5 }}>
                      {React.cloneElement(service.icon, { sx: { fontSize: 32, color: service.color } })}
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'text.primary', mb: 1.5 }}>
                      {service.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                      {service.description}
                    </Typography>
                  </Box>
                  <Box sx={{ mt: 3 }}>
                    <Button variant="text" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/requests')} sx={{ color: service.color, fontWeight: 'bold', textTransform: 'none' }}>
                      Оставить заявку
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* --- НОВЫЙ БЛОК: ТАРИФЫ И ОПЛАТА --- */}
        <Paper
          elevation={0}
          sx={{
            mt: 8, p: { xs: 3, md: 5 }, borderRadius: 4,
            background: 'linear-gradient(135deg, #43a047 0%, #66bb6a 100%)',
            color: 'white',
            boxShadow: '0 20px 50px rgba(76, 175, 80, 0.2)',
          }}
        >
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={3} textAlign="center">
              <ReceiptLongIcon sx={{ fontSize: 80, mb: 1, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))' }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h4" component="h3" fontWeight="bold">Тарифы и оплата счетчиков</Typography>
              <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
                Просматривайте актуальные тарифы на все услуги, передавайте показания счетчиков и оплачивайте квитанции онлайн в один клик.
              </Typography>
            </Grid>
            <Grid item xs={12} md={3} textAlign="center">
              <Button
                variant="contained"
                size="large"
                startIcon={<CreditCardIcon />}
                onClick={() => navigate('/my-invoices')} // Ведет на страницу счетов
                sx={{
                  backgroundColor: 'white', color: '#43a047', fontWeight: 'bold',
                  borderRadius: '50px', px: 4, py: 1.5,
                  '&:hover': { backgroundColor: '#f1f8e9' }
                }}
              >
                Перейти к оплате
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* --- БЛОК: КАК ЭТО РАБОТАЕТ? --- */}
        <Box mt={8}>
          <Typography variant="h3" textAlign="center" fontWeight="bold" mb={5}>Как это работает?</Typography>
          <Grid container spacing={3}>
            {processSteps.map((step, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Box textAlign="center" sx={{
                    width: {
                        xs: '80vw',   // 90% ширины viewport на телефонах
                        sm: '80vw',   // 80% на планшетах
                        md: '300px',  // фиксированная на ноутбуках
                        lg: '360px'   // фиксированная на больших экранах
                      },
                      minHeight: {
                        xs: '180px',
                        sm: '200px',
                        md: '240px',
                        lg: '260px'
                      },}} >
                  <Box sx={{
                    mx: 'auto', width: 80, height: 80,
                    borderRadius: '50%', background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2,
                    boxShadow: '0 8px 24px rgba(66, 165, 245, 0.2)'
                  }}>
                    {React.cloneElement(step.icon, { sx: { fontSize: 40, color: 'primary.main' } })}
                  </Box>
                  <Typography variant="h6" fontWeight="bold" mb={1}>{step.title}</Typography>
                  <Typography color="text.secondary">{step.description}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>

      </Container>
    </Box>
  );
}