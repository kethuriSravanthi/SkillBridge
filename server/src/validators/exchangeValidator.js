import mongoose from 'mongoose';

const validateExchangeRequest = (data = {}) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) data = {};

  const errors = [];
  const text = (value) => (typeof value === 'string' ? value.trim() : '');

  const skillOffered = text(data.skillOffered);
  const skillWanted = text(data.skillWanted);
  const message = text(data.message);

  if (!mongoose.isValidObjectId(data.receiver)) {
    errors.push({ field: 'receiver', message: 'A valid receiver is required' });
  }
  if (!skillOffered || skillOffered.length > 50) {
    errors.push({ field: 'skillOffered', message: 'Please choose a valid skill you offer' });
  }
  if (!skillWanted || skillWanted.length > 50) {
    errors.push({ field: 'skillWanted', message: 'Please choose a valid skill you want to learn' });
  }
  if (message.length > 500) {
    errors.push({ field: 'message', message: 'Message cannot exceed 500 characters' });
  }

  return {
    errors,
    value: { receiver: data.receiver, skillOffered, skillWanted, message },
  };
};

const validateResponse = (data = {}) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) data = {};

  if (!['accept', 'reject'].includes(data.action)) {
    return [{ field: 'action', message: 'Action must be "accept" or "reject"' }];
  }
  return [];
};

export { validateExchangeRequest, validateResponse };
