import axios from 'axios';

// --- ВОТ ГДЕ БЫЛА ОШИБКА ---
// URL должен содержать префикс, который слушает контроллер.
// И он должен начинаться с /api/, чтобы его перехватил прокси!
const API_URL = '/api/admin'; 

export const getUsersWithUnits = () => {
    // В итоге запрос пойдет на /api/admin/all-users-with-units
    return axios.get(`${API_URL}/all-users-with-units`);
};

export const adminCreateUnit = (userId, unitData) => axios.post(`${API_URL}/users/${userId}/units`, unitData);
export const adminUpdateUnit = (unitId, unitData) => axios.put(`${API_URL}/units/${unitId}`, unitData);
export const adminDeleteUnit = (unitId) => axios.delete(`${API_URL}/units/${unitId}`);

export const getPendingUnits = () => axios.get(`${API_URL}/units/pending`);
export const approveUnit = (unitId) => axios.post(`${API_URL}/units/${unitId}/approve`);
export const rejectUnit = (unitId) => axios.post(`${API_URL}/units/${unitId}/reject`);