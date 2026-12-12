import api from './api';

const data = (res) => res.data.data;

const financeService = {
  getInvoices: async () => data(await api.get('/finance/invoices')),
  getInvoice: async (id) => data(await api.get(`/finance/invoices/${id}`)),
  downloadInvoicePdf: async (id) =>
    (await api.get(`/finance/invoices/${id}/pdf`, { responseType: 'blob' })).data,
  payInvoice: async (id, method) => data(await api.post(`/finance/invoices/${id}/pay`, { method })),
  getSummary: async () => data(await api.get('/finance/summary')),
  getPaymentConfig: async () => data(await api.get('/finance/payment-config')),
  startRazorpay: async (id) => data(await api.post(`/finance/invoices/${id}/razorpay-order`)),
  confirmRazorpay: async (id, payload) => data(await api.post(`/finance/invoices/${id}/razorpay-verify`, payload)),
  getFee: async () => data(await api.get('/finance/fee')),
  setFee: async (fee) => data(await api.put('/finance/fee', { fee }))
};

export default financeService;