import axios from 'axios';
const API_URL = '/api/invoices';

export const getMyInvoices = () => {
    return axios.get(`${API_URL}/my`);
};

export const createPaymentIntent = (invoiceId) => {
    return axios.post(`${API_URL}/${invoiceId}/create-payment-intent`);
};

export const downloadInvoicePdf = (invoiceId) => {
    return axios.get(`${API_URL}/${invoiceId}/download`, {
        responseType: 'blob',
    });
};