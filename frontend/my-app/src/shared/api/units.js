import axios from 'axios';

// Префикс для ПОЛЬЗОВАТЕЛЬСКИХ запросов
const USER_API_URL = '/api/units'; 

// --- НАЧАЛО ИЗМЕНЕНИЙ ---
// Новый префикс для АДМИНСКИХ запросов
const ADMIN_API_URL = '/api/admin/units'; 
// --- КОНЕЦ ИЗМЕНЕНИЙ ---


// --- Пользовательские функции (остаются без изменений) ---
export const getMyUnits = () => axios.get(`${USER_API_URL}/my`);
export const requestNewUnit = (unitData) => axios.post(`${USER_API_URL}/request`, unitData);


// --- Админские функции (ИСПРАВЛЕНЫ) ---
export const getPendingUnits = () => axios.get(`${ADMIN_API_URL}/pending`);
export const approveUnit = (unitId) => axios.post(`${ADMIN_API_URL}/${unitId}/approve`);
export const rejectUnit = (unitId) => axios.post(`${ADMIN_API_URL}/${unitId}/reject`);

export const getAllUnits = () => {
    // Используем USER_API_URL, так как наш контроллер находится на /units
    return axios.get(`${USER_API_URL}/all`); 
};