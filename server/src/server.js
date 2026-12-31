import app from './app.js';
import connectDB from './config/db.js';
import { env } from './config/env.js';

// Start the database connection first, then accept HTTP requests.
const startServer = async () => {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`SkillBridge API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});
