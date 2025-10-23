import axios from 'axios';

const API_URL = '/api/ai';

/**
 * Отправляет вопрос на бэкенд для обработки ИИ
 * @param {string} question - Вопрос пользователя
 * @returns {Promise<string>} - Ответ от ИИ
 */
export const askAi = async (question) => {
  const response = await axios.post(`${API_URL}/ask`, { question });
  return response.data.answer; // Возвращаем только сам текст ответа
};