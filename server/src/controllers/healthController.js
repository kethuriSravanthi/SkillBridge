import mongoose from 'mongoose';

// GET /api/health — a simple endpoint to prove the API and database are alive.
const getHealth = (req, res) => {
  // mongoose.connection.readyState: 0 = disconnected, 1 = connected
  const isConnected = mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    message: 'SkillBridge API is running',
    data: {
      status: 'ok',
      database: isConnected ? 'connected' : 'disconnected',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
};

export { getHealth };
