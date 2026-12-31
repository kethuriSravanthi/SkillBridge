import api from '../../lib/api.js';

export const sendExchangeRequest = (payload) => api.post('/exchanges', payload);
export const fetchSentRequests = () => api.get('/exchanges/sent');
export const fetchReceivedRequests = () => api.get('/exchanges/received');
export const respondToRequest = (exchangeId, action) =>
  api.patch(`/exchanges/${exchangeId}/respond`, { action });
