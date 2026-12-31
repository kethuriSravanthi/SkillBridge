import api from '../../lib/api.js';

export const fetchConversations = () => api.get('/messages/conversations');
export const fetchConversation = (partnerId) => api.get(`/messages/${partnerId}`);
export const sendMessage = (payload) => api.post('/messages', payload);
