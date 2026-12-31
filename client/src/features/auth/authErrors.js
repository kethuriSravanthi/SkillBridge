// Turns an Axios error from our API into a message + per-field errors for forms.
// Both LoginPage and RegisterPage use this so error handling stays consistent.
export const extractAuthErrors = (err) => {
  const data = err.response?.data;
  const fieldErrors = {};

  if (Array.isArray(data?.errors)) {
    data.errors.forEach(({ field, message }) => {
      if (field) fieldErrors[field] = message;
    });
  }

  return {
    message: data?.message || err.message || 'Something went wrong. Please try again.',
    fieldErrors,
  };
};
