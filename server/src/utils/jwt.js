import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Creates a signed token containing only the user's ID (never the password).
const generateToken = (user) =>
  jwt.sign({ id: user._id.toString() }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

// Checks the signature and expiry; throws if the token was tampered with or expired.
const verifyToken = (token) => jwt.verify(token, env.jwtSecret);

export { generateToken, verifyToken };
