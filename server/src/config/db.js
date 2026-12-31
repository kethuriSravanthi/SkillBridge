import mongoose from 'mongoose';
import { env } from './env.js';

// Mongoose manages the connection between Express and MongoDB.
const connectDB = async () => {
  try {
    const connection = await mongoose.connect(env.mongoUri);
    console.log(`MongoDB connected: ${connection.connection.host}`);
    return connection;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
};

mongoose.connection.on('error', (error) => {
  console.error('MongoDB connection error:', error.message);
});

export default connectDB;
