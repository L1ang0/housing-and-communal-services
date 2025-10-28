import axios from 'axios';

// Используем "сломанный" путь без /api, как мы договорились
const API_URL = '/api/requests';

// --- ПОЛЬЗОВАТЕЛЬСКИЕ ФУНКЦИИ ---

/**
 * Получает список заявок текущего пользователя.
 */
export const getMyRequests = () => axios.get(`${API_URL}/my`);

/**
 * Создает новую заявку.
 * @param {object} requestData - Данные заявки { unitId, title, description }
 */
export const createRequest = (requestData) => axios.post(API_URL, requestData);


// --- ОБЩИЕ ФУНКЦИИ ---

/**
 * Добавляет комментарий к заявке.
 * @param {number} id - ID заявки.
 * @param {string} text - Текст комментария.
 */
export const addComment = (id, text) => axios.post(`${API_URL}/${id}/comments`, { text });


// --- ФУНКЦИИ ДЛЯ СОТРУДНИКОВ/АДМИНОВ ---

/**
 * Получает список всех заявок в системе.
 */
export const getAllRequests = () => axios.get(`${API_URL}/all`);

/**
 * Обновляет статус заявки.
 * @param {number} id - ID заявки.
 * @param {string} status - Новый статус (например, 'IN_PROGRESS').
 */
export const updateRequestStatus = (id, status) => axios.put(`${API_URL}/${id}/status`, { status });

export const updateRequest = (id, requestData) => axios.put(`${API_URL}/${id}`, requestData);

export const cancelRequest = (id) => axios.delete(`${API_URL}/${id}`);