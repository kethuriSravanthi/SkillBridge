import User from '../models/userModel.js';
import AppError from '../utils/appError.js';
import { verifyToken } from '../utils/jwt.js';

// Authentication middleware: runs before protected controllers.
// It reads "Authorization: Bearer <token>", verifies it, loads the user, and attaches req.user.
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      throw new AppError('You are not logged in. Please provide an authentication token.', 401);
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      throw new AppError('Invalid or expired token. Please log in again.', 401);
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      throw new AppError('The user belonging to this token no longer exists.', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error); // Pass to the central error handler
  }
};

export { protect };
