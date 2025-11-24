import axios from 'axios';

// URL нашего бэкенда
const API_URL = 'http://localhost:8080/api/auth';

// Функция для регистрации
export const register = async (userData) => {
  try {
    // Эндпоинт регистрации на бэкенде: /api/auth/signup
    const response = await axios.post(`${API_URL}/signup`, userData);
    return response.data;
  } catch (error) {
    // Пробрасываем ошибку для обработки в компоненте
    throw error.response?.data || { message: error.message };
  }
};

// Функция для входа в систему
export const login = async (credentials) => {
  try {
    // Эндпоинт входа на бэкенде: /api/auth/signin
    // Бэкенд ожидает 'username' и 'password'
    const response = await axios.post(`${API_URL}/signin`, credentials);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: error.message };
  }
};

// Хелпер для проверки роли администратора
// Бэкенд возвращает роли в виде массива строк: ["ROLE_RESIDENT", "ROLE_ADMIN"]
export const isAdmin = (user) => {
  return user?.roles?.includes('ROLE_ADMIN');
};

// Настраиваем axios interceptor, чтобы автоматически добавлять
// заголовок Authorization к каждому запросу, если токен есть в localStorage.
// Этот код у вас уже был и он абсолютно корректен.
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    // Наш Spring Security ожидает токен в формате "Bearer <token>"
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

// Функция запроса на сброс пароля
export const requestPasswordReset = async (email) => {
  // Используем полный URL, чтобы запрос ушел на порт 8080
  const response = await axios.post(`${API_URL}/forgot-password`, { email });
  return response.data;
};

// Функция сброса пароля
export const resetPassword = async (token, newPassword) => {
  // Используем полный URL, чтобы запрос ушел на порт 8080
  const response = await axios.post(`${API_URL}/reset-password`, { token, newPassword });
  return response.data;
};