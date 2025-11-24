import axios from 'axios';

// Используем /api/billing, так как прокси на фронтенде настроен на перехват /api,
// даже если на бэкенде у контроллера нет этого префикса.
const API_URL = '/api/billing';

// --- API для Услуг (Service Types) ---

/**
 * Получает все типы коммунальных услуг
 * @returns {Promise<AxiosResponse<any>>}
 */
export const getAllServiceTypes = () => {
    return axios.get(`${API_URL}/services`);
};


export const updateServiceType = (id, serviceData) => {
    return axios.put(`${API_URL}/services/${id}`, serviceData);
};

export const deleteServiceType = (id) => {
    return axios.delete(`${API_URL}/services/${id}`);
};

/**
 * Создает новый тип услуги
 * @param {string} name - Название новой услуги
 * @returns {Promise<AxiosResponse<any>>}
 */
 export const createServiceType = (serviceData) => { // 1. Переименовываем аргумент в data
    return axios.post(`${API_URL}/services`, serviceData); // 2. Просто передаем этот объект дальше
};


// --- API для Тарифов (Tariffs) ---

/**
 * Получает все тарифы для конкретной услуги
 * @param {number} serviceId - ID услуги
 * @returns {Promise<AxiosResponse<any>>}
 */
export const getTariffsByServiceId = (serviceId) => {
    return axios.get(`${API_URL}/services/${serviceId}/tariffs`);
};

/**
 * Создает новый тариф
 * @param {object} tariffData - Данные для нового тарифа
 * @param {number} tariffData.serviceTypeId - ID услуги
 * @param {number} tariffData.price - Цена
 * @param {string} tariffData.unitOfMeasurement - Единица измерения
 * @param {string} tariffData.effectiveDate - Дата начала действия (в формате 'YYYY-MM-DD')
 * @returns {Promise<AxiosResponse<any>>}
 */
export const createTariff = (tariffData) => {
    return axios.post(`${API_URL}/tariffs`, tariffData);
};

export const updateTariff = (id, tariffData) => {
    return axios.put(`${API_URL}/tariffs/${id}`, tariffData);
};

export const deleteTariff = (id) => {
    return axios.delete(`${API_URL}/tariffs/${id}`);
};

/**
 * Запускает на бэкенде процесс генерации ежемесячных счетов
 * @returns {Promise<AxiosResponse<any>>}
 */
 export const generateMonthlyInvoices = () => {
    return axios.post(`/api/billing/invoices/generate-monthly`);
};