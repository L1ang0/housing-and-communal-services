import axios from 'axios';

// URL нашего UserController на бэкенде
const API_URL = 'http://localhost:8080/api/users';

// Мы экспортируем не объект userApi, а функции напрямую для удобства
// axios уже настроен с interceptor'ом в auth.js, поэтому токен будет подставляться автоматически


export const enableUser = (id) => axios.put(`${API_URL}/${id}/enable`);
export const disableUser = (id) => axios.put(`${API_URL}/${id}/disable`);

export const updateUserRoles = (userId, roles) => {
  return axios.put(`${API_URL}/${userId}/roles`, roles);
};
/**
 * Получает список всех пользователей (для админа)
 */
export const getAllUsers = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

/**
 * Получает пользователя по его ID
 * @param {number} id - ID пользователя
 */
export const getUserById = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`);
  return response.data;
};

/**
 * Обновляет данные пользователя
 * @param {number} id - ID пользователя для обновления
 * @param {object} userData - Данные для обновления (например, { fullName, email, phone })
 */

 export const updateCurrentUser = async (userData) => {
  const response = await axios.put(`${API_URL}/me`, userData);
  return response.data;
};
export const updateUser = async (id, userData) => {
  // Наш бэкенд ожидает поле fullName
  const payload = {
    ...userData,
    fullName: userData.name, // Переименовываем name -> fullName для совместимости
  };
  delete payload.name; // Удаляем старое поле name

  const response = await axios.put(`${API_URL}/${id}`, payload);
  return response.data;
};

/**
 * Удаляет пользователя (для админа)
 * @param {number} id - ID пользователя для удаления
 */
export const deleteUser = async (id) => {
  await axios.delete(`${API_URL}/${id}`);
};

export const getCurrentUser = async () => {
  const response = await axios.get(`${API_URL}/me`);
  return response.data;
};

export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return axios.post(`${API_URL}/me/avatar`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const deleteAvatar = () => axios.delete(`${API_URL}/me/avatar`);

export const changePassword = (passwordData) => {
  return axios.post(`${API_URL}/me/change-password`, passwordData);
};