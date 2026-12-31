import mongoose from 'mongoose';
import User from '../models/userModel.js';
import Message from '../models/messageModel.js';
import AppError from '../utils/appError.js';

const PUBLIC_FIELDS = 'name headline availability';
const populateMessages = (query) =>
  query.populate([
    { path: 'sender', select: PUBLIC_FIELDS },
    { path: 'receiver', select: PUBLIC_FIELDS },
  ]);

const publicPartner = (user) => ({
  id: user._id.toString(),
  name: user.name,
  headline: user.headline,
  availability: user.availability,
});

const sendMessage = async (senderId, { receiver: receiverId, body }) => {
  if (senderId.toString() === receiverId) {
    throw new AppError('You cannot message yourself', 400);
  }
  if (!mongoose.isValidObjectId(receiverId)) {
    throw new AppError('Invalid receiver ID', 400);
  }

  const receiver = await User.findById(receiverId);
  if (!receiver) {
    throw new AppError('Member not found', 404);
  }

  const message = await Message.create({ sender: senderId, receiver: receiverId, body });
  return await message.populate([
    { path: 'sender', select: PUBLIC_FIELDS },
    { path: 'receiver', select: PUBLIC_FIELDS },
  ]);
};

const getConversation = async (currentUserId, partnerId) => {
  if (!mongoose.isValidObjectId(partnerId)) {
    throw new AppError('Invalid partner ID', 400);
  }
  const partner = await User.findById(partnerId);
  if (!partner) {
    throw new AppError('Member not found', 404);
  }

  // Mark incoming messages from this partner as read.
  await Message.updateMany(
    { sender: partnerId, receiver: currentUserId, readAt: null },
    { $set: { readAt: new Date() } }
  );

  const messages = await populateMessages(
    Message.find({
      $or: [
        { sender: currentUserId, receiver: partnerId },
        { sender: partnerId, receiver: currentUserId },
      ],
    }).sort({ createdAt: 1 })
  );

  return { partner: publicPartner(partner), messages };
};

// Groups all messages involving the current user by partner in JavaScript.
// Simple and readable for assignment scale (an aggregation pipeline would scale better).
const getConversations = async (currentUserId) => {
  const messages = await populateMessages(
    Message.find({ $or: [{ sender: currentUserId }, { receiver: currentUserId }] }).sort({
      createdAt: -1,
    })
  );

  const byPartner = new Map();

  messages.forEach((message) => {
    if (!message.sender || !message.receiver) return;

    const isMine = message.sender._id.toString() === currentUserId.toString();
    const partner = isMine ? message.receiver : message.sender;
    const partnerId = partner._id.toString();

    if (!byPartner.has(partnerId)) {
      byPartner.set(partnerId, {
        partner: publicPartner(partner),
        lastMessage: message,
        unreadCount: 0,
      });
    }
    if (!isMine && !message.readAt) {
      byPartner.get(partnerId).unreadCount += 1;
    }
  });

  return [...byPartner.values()].sort(
    (a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt)
  );
};

export { sendMessage, getConversation, getConversations };
