import User from '../models/userModel.js';
import { getExchangesForUser } from './exchangeService.js';

const idOf = (doc) => doc?._id?.toString();

// Turns exchange status changes into a simple activity timeline.
const buildActivities = (user, exchanges) => {
  const activities = exchanges.map((exchange) => {
    const isSender = idOf(exchange.sender) === user._id.toString();
    const other = isSender ? exchange.receiver : exchange.sender;
    const name = other?.name || 'a member';

    let type;
    let message;
    if (exchange.status === 'pending') {
      type = isSender ? 'request_sent' : 'request_received';
      message = isSender
        ? `You sent an exchange request to ${name}`
        : `${name} sent you an exchange request`;
    } else if (exchange.status === 'accepted') {
      type = 'request_accepted';
      message = `Exchange with ${name} was accepted`;
    } else {
      type = 'request_rejected';
      message = `Exchange with ${name} was rejected`;
    }

    return { type, message, timestamp: exchange.updatedAt };
  });

  activities.push({ type: 'joined', message: 'You joined SkillBridge', timestamp: user.createdAt });

  return activities
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 8);
};

const getDashboardData = async (userId) => {
  const [user, exchanges] = await Promise.all([
    User.findById(userId),
    getExchangesForUser(userId),
  ]);

  const pendingReceived = exchanges.filter(
    (exchange) =>
      exchange.status === 'pending' && idOf(exchange.receiver) === userId.toString()
  );
  const pendingSent = exchanges.filter(
    (exchange) => exchange.status === 'pending' && idOf(exchange.sender) === userId.toString()
  );
  const acceptedExchanges = exchanges.filter((exchange) => exchange.status === 'accepted');

  return {
    user,
    stats: {
      skillsOffered: user.skillsOffered.length,
      skillsWanted: user.skillsWanted.length,
      pendingReceived: pendingReceived.length,
      pendingSent: pendingSent.length,
      acceptedExchanges: acceptedExchanges.length,
    },
    pendingRequests: pendingReceived.slice(0, 5),
    acceptedExchanges: acceptedExchanges.slice(0, 5),
    recentActivities: buildActivities(user, exchanges),
  };
};

export { getDashboardData };
