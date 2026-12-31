import { validateExchangeRequest, validateResponse } from '../validators/exchangeValidator.js';
import {
  sendRequest,
  getSentRequests,
  getReceivedRequests,
  respondToRequest,
} from '../services/exchangeService.js';

const createRequest = async (req, res) => {
  const { errors, value } = validateExchangeRequest(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  const exchange = await sendRequest(req.user._id, value);
  return res.status(201).json({
    success: true,
    message: 'Exchange request sent',
    data: { exchange },
  });
};

const listSent = async (req, res) => {
  const exchanges = await getSentRequests(req.user._id);
  res.status(200).json({ success: true, message: 'Sent requests fetched', data: { exchanges } });
};

const listReceived = async (req, res) => {
  const exchanges = await getReceivedRequests(req.user._id);
  res.status(200).json({ success: true, message: 'Received requests fetched', data: { exchanges } });
};

const respond = async (req, res) => {
  const errors = validateResponse(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  const exchange = await respondToRequest(req.user._id, req.params.id, req.body.action);
  return res.status(200).json({
    success: true,
    message: `Request ${exchange.status}`,
    data: { exchange },
  });
};

export { createRequest, listSent, listReceived, respond };
