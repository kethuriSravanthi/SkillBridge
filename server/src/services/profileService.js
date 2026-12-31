import mongoose from 'mongoose';
import User from '../models/userModel.js';
import AppError from '../utils/appError.js';

const getOwnProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};

const updateProfile = async (userId, profileData) => {
  // returnDocument: 'after' → return the updated document instead of the old one
  // (Mongoose 9 renamed the older `new: true` option)
  // runValidators: true → apply schema rules to the update too
  const user = await User.findByIdAndUpdate(userId, { $set: profileData }, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};

const getPublicProfile = async (userId) => {
  // Invalid ObjectId strings would otherwise throw a Mongoose CastError (500).
  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError('Invalid user ID', 400);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  // Use the public view so email and other private data are never returned.
  return user.toPublicProfile();
};

export { getOwnProfile, updateProfile, getPublicProfile };
