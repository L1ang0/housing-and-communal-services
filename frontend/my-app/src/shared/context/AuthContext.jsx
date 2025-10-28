import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { getCurrentUser } from '../api/users'; // Убедитесь, что этот импорт правильный

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token')); // Просто читаем токен
  const [loading, setLoading] = useState(true); // Состояние для первоначальной загрузки

  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        try {
          const decodedToken = jwtDecode(token);
          if (decodedToken.exp * 1000 > Date.now()) {
            // Токен валиден, теперь получаем полные данные пользователя с сервера
            const fullUserData = await getCurrentUser();
            setUser(fullUserData);
          } else {
            // Токен истек, очищаем
            logout();
          }
        } catch (error) {
          console.error("Auth initialization failed:", error);
          logout(); // Сбрасываем все в случае ошибки декодирования или запроса
        }
      }
      setLoading(false); // Завершаем загрузку в любом случае
    };

    initializeAuth();
  }, []); // Пустой массив зависимостей, чтобы эффект сработал только один раз при монтировании

  const login = async (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    try {
      // Сразу после логина загружаем полный профиль
      const fullUserData = await getCurrentUser();
      setUser(fullUserData);
    } catch (error) {
      console.error("Failed to fetch user after login:", error);
      // Если не удалось загрузить профиль, лучше разлогинить пользователя
      logout();
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const updateUser = (newUserData) => {
    setUser(prevUser => {
      if (!prevUser) return null;
      return { ...prevUser, ...newUserData };
    });
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isAdmin: user?.roles?.includes('ROLE_ADMIN') || false,
    isEmployee: user?.roles?.includes('ROLE_EMPLOYEE') || false,
    hasRole: (role) => user?.roles?.includes(role) || false,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};