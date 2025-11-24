import axios from 'axios';

const API_URL = '/api/meters';

// --- Функции для пользователя (ROLE_RESIDENT) ---

/**
 * Получает все счетчики текущего пользователя.
 */
export const getMyMeters = () => {
    return axios.get(`${API_URL}/my`);
};

/**
 * Отправляет новое показание для указанного счетчика.
 * @param {number} meterId - ID счетчика.
 * @param {number} value - Значение показания.
 */
export const submitMeterReading = (meterId, value) => {
    return axios.post(`${API_URL}/${meterId}/readings`, { value });
};

// --- Функции для администратора (ROLE_ADMIN) ---

/**
 * Получает ВСЕ счетчики в системе.
 */
export const getAllMeters = () => {
    return axios.get(API_URL);
};

/**
 * Создает новый счетчик.
 * @param {object} meterData - Данные для нового счетчика.
 */
export const createMeter = (meterData) => {
    return axios.post(API_URL, meterData);
};

/**
 * Обновляет существующий счетчик.
 * @param {number} meterId - ID счетчика для обновления.
 * @param {object} meterData - Данные для обновления счетчика.
 */
 export const updateMeter = (meterId, meterData) => {
    return axios.put(`${API_URL}/${meterId}`, meterData);
};


/**
 * Удаляет счетчик.
 * @param {number} meterId - ID счетчика для удаления.
 */
export const deleteMeter = (meterId) => {
    return axios.delete(`${API_URL}/${meterId}`);
};