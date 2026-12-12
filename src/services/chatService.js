import api from './api';

const chatService = {
  sendMessage: async (message, conversationId, importedContext, language) => {
    const res = await api.post('/chat/message', { message, conversationId, importedContext, language });
    return res.data;
  },
  sendReport: async (file, message, conversationId) => {
    const form = new FormData();
    form.append('file', file);
    if (message) form.append('message', message);
    if (conversationId) form.append('conversationId', conversationId);
    const res = await api.post('/chat/report', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 90000
    });
    return res.data;
  },
  importContext: async (conversationIds) => (await api.post('/chat/import', { conversationIds })).data,
  getContext: async () => (await api.get('/chat/context')).data,
  createBrief: async (conversationId) =>
    (await api.post(`/chat/conversations/${conversationId}/brief`)).data,
  clearContext: async () => (await api.delete('/chat/context')).data,
  listConversations: async () => (await api.get('/chat/conversations')).data,
  getConversation: async (id) => (await api.get(`/chat/conversations/${id}`)).data,
  deleteConversation: async (id) => (await api.delete(`/chat/conversations/${id}`)).data
};

export default chatService;