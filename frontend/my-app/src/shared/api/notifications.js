// src/shared/api/notifications.js
import axios from 'axios';

// Убедитесь, что вы используете относительный путь для работы с прокси
const API_URL = '/api/notifications';

/**
 * Получает уведомления текущего пользователя
 */
export const getMyNotifications = () => {
  return axios.get(`${API_URL}/my`);
};

/**
 * Помечает уведомление как прочитанное
 * @param {number} id - ID уведомления
 */
export const markAsRead = (id) => {
  return axios.post(`${API_URL}/${id}/read`);
};

export const markAllAsRead = () => {
  return axios.post(`${API_URL}/read-all`);
};