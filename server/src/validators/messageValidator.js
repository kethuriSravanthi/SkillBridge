import mongoose from 'mongoose';

const validateSendMessage = (data = {}) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) data = {};

  const errors = [];
  const body = typeof data.body === 'string' ? data.body.trim() : '';

  if (!mongoose.isValidObjectId(data.receiver)) {
    errors.push({ field: 'receiver', message: 'A valid receiver is required' });
  }
  if (!body || body.length > 1000) {
    errors.push({ field: 'body', message: 'Message must be between 1 and 1000 characters' });
  }

  return { errors, value: { receiver: data.receiver, body } };
};

export { validateSendMessage };
