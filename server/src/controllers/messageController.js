import { validateSendMessage } from '../validators/messageValidator.js';
import { sendMessage, getConversation, getConversations } from '../services/messageService.js';

const createMessage = async (req, res) => {
  const { errors, value } = validateSendMessage(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  const message = await sendMessage(req.user._id, value);
  return res.status(201).json({
    success: true,
    message: 'Message sent',
    data: { message },
  });
};

const listConversations = async (req, res) => {
  const conversations = await getConversations(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Conversations fetched',
    data: { conversations },
  });
};

const getMessagesWithPartner = async (req, res) => {
  const conversation = await getConversation(req.user._id, req.params.partnerId);
  res.status(200).json({
    success: true,
    message: 'Conversation fetched',
    data: conversation,
  });
};

export { createMessage, listConversations, getMessagesWithPartner };
