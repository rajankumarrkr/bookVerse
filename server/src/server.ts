import app from './app';
import { connectDB } from './config/db';
import { env } from './config/env';

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start server
    const PORT = parseInt(env.PORT, 10);
    app.listen(PORT, () => {
      console.log(`
  ╔══════════════════════════════════════════╗
  ║                                          ║
  ║   📚 BookVerse API Server                ║
  ║   Running on port ${PORT}                  ║
  ║   Environment: ${env.NODE_ENV.padEnd(17)}      ║
  ║                                          ║
  ╚══════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
