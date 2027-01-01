const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validators return an array of { field, message } errors so React can show them next to inputs.
// Keeping validation here avoids installing an extra dependency and keeps controllers small.
const validateRegister = (data = {}) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) data = {};

  const errors = [];
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const password = typeof data.password === 'string' ? data.password : '';

  if (name.length < 2 || name.length > 60) {
    errors.push({ field: 'name', message: 'Name must be between 2 and 60 characters' });
  }
  if (!emailPattern.test(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address' });
  }
  if (password.length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
  }

  return errors;
};

const validateLogin = (data = {}) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) data = {};

  const errors = [];
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const password = typeof data.password === 'string' ? data.password : '';

  if (!emailPattern.test(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address' });
  }
  if (!password) {
    errors.push({ field: 'password', message: 'Password is required' });
  }

  return errors;
};

export { validateRegister, validateLogin };
