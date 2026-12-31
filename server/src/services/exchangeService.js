import mongoose from 'mongoose';
import User from '../models/userModel.js';
import Exchange from '../models/exchangeModel.js';
import AppError from '../utils/appError.js';

// Only load public profile fields when populating sender/receiver — never email or password.
const PUBLIC_FIELDS = 'name headline location availability skillsOffered skillsWanted';
const populateExchange = (query) =>
  query
    .populate([{ path: 'sender', select: PUBLIC_FIELDS }, { path: 'receiver', select: PUBLIC_FIELDS }])
    .sort({ createdAt: -1 });

const hasSkill = (skills = [], name) =>
  skills.some((skill) => skill.name.toLowerCase() === name.toLowerCase());

const sendRequest = async (senderId, { receiver: receiverId, skillOffered, skillWanted, message }) => {
  // senderId is a Mongoose ObjectId and receiverId is a string from JSON — compare as strings.
  if (senderId.toString() === receiverId) {
    throw new AppError('You cannot send an exchange request to yourself', 400);
  }
  if (!mongoose.isValidObjectId(receiverId)) {
    throw new AppError('Invalid receiver ID', 400);
  }

  const [sender, receiver] = await Promise.all([
    User.findById(senderId),
    User.findById(receiverId),
  ]);
  if (!sender || !receiver) {
    throw new AppError('Member not found', 404);
  }

  // Business integrity: the offered skill must belong to the sender,
  // and the wanted skill must be offered by the receiver.
  if (!hasSkill(sender.skillsOffered, skillOffered)) {
    throw new AppError(`"${skillOffered}" is not in your offered skills`, 400);
  }
  if (!hasSkill(receiver.skillsOffered, skillWanted)) {
    throw new AppError(`"${skillWanted}" is not offered by ${receiver.name}`, 400);
  }

  const existingPending = await Exchange.findOne({
    status: 'pending',
    $or: [
      { sender: senderId, receiver: receiverId },
      { sender: receiverId, receiver: senderId },
    ],
  });
  if (existingPending) {
    throw new AppError('A pending exchange request already exists between you and this member', 409);
  }

  const exchange = await Exchange.create({
    sender: senderId,
    receiver: receiverId,
    skillOffered,
    skillWanted,
    message,
  });

  return await exchange.populate([
    { path: 'sender', select: PUBLIC_FIELDS },
    { path: 'receiver', select: PUBLIC_FIELDS },
  ]);
};

const getSentRequests = async (userId) => populateExchange(Exchange.find({ sender: userId }));

const getReceivedRequests = async (userId) =>
  populateExchange(Exchange.find({ receiver: userId }));

const getExchangesForUser = async (userId) =>
  populateExchange(Exchange.find({ $or: [{ sender: userId }, { receiver: userId }] }));

// Authorization: only the receiver may accept or reject a pending request.
const respondToRequest = async (userId, requestId, action) => {
  if (!mongoose.isValidObjectId(requestId)) {
    throw new AppError('Invalid request ID', 400);
  }

  const exchange = await Exchange.findById(requestId);
  if (!exchange) {
    throw new AppError('Exchange request not found', 404);
  }
  // Normalise both to strings: req.user._id is an ObjectId, exchange.receiver is an ObjectId.
  if (exchange.receiver.toString() !== userId.toString()) {
    throw new AppError('Only the receiver can respond to this request', 403);
  }
  if (exchange.status !== 'pending') {
    throw new AppError('This request has already been responded to', 400);
  }

  exchange.status = action === 'accept' ? 'accepted' : 'rejected';
  await exchange.save();

  return await exchange.populate([
    { path: 'sender', select: PUBLIC_FIELDS },
    { path: 'receiver', select: PUBLIC_FIELDS },
  ]);
};

export { sendRequest, getSentRequests, getReceivedRequests, getExchangesForUser, respondToRequest };
