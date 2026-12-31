import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// In ES Modules there is no built-in __dirname, so we work it out from this file's URL.
const currentDir = path.dirname(fileURLToPath(import.meta.url));

// This file is server/src/config/env.js, so three levels up is the project root.
// Keeping one .env at the root matches .env.example in the root.
const rootEnvPath = path.resolve(currentDir, '../../../.env');
dotenv.config({ path: rootEnvPath });

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI is missing. Copy .env.example to .env in the project root.');
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI,
};
