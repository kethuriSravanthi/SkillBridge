import User from '../models/userModel.js';
import AppError from '../utils/appError.js';
import { generateToken } from '../utils/jwt.js';

// Services hold reusable business logic, separate from HTTP request/response details.
const registerUser = async ({ name, email, password }) => {
  const normalisedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalisedEmail });
  if (existingUser) {
    throw new AppError('An account with this email already exists', 409);
  }

  // The pre('save') hook in userModel hashes the password before storing it.
  const user = await User.create({
    name: name.trim(),
    email: normalisedEmail,
    password,
  });

  const token = generateToken(user);
  return { user, token };
};

const loginUser = async ({ email, password }) => {
  // select('+password') overrides the model's select: false so we can verify the hash.
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

  // Use the same generic message for both failures so we don't reveal which emails exist.
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken(user);
  return { user, token };
};

export { registerUser, loginUser };
