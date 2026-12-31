import { validateRegister, validateLogin } from '../validators/authValidator.js';
import { registerUser, loginUser } from '../services/authService.js';

const register = async (req, res) => {
  const errors = validateRegister(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  const { user, token } = await registerUser(req.body);
  // user.toJSON() strips the password hash before the response is sent.
  return res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: { user, token },
  });
};

const login = async (req, res) => {
  const errors = validateLogin(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  const { user, token } = await loginUser(req.body);
  return res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user, token },
  });
};

// req.user was attached by the protect middleware.
const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Current user fetched',
    data: { user: req.user },
  });
};

// With stateless JWTs, the client simply deletes its stored token.
// This endpoint exists for a consistent API and a place to add token revocation later.
const logout = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

export { register, login, getMe, logout };
