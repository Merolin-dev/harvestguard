const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config/environment');

// Connect to MongoDB then start server
const startServer = async () => {
  await connectDB();

  app.listen(config.port, () => {
    console.log(`\n🌾 HarvestGuard API Server`);
    console.log(`📡 Running on: http://localhost:${config.port}`);
    console.log(`🔧 Environment: ${config.nodeEnv}`);
    console.log(`📅 Started at: ${new Date().toLocaleString()}\n`);
  });
};

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
