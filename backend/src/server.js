import app from './app.js';
import { connectToDatabase } from './config/db.js';

// Local development entry point. On Vercel the app is served through the
// serverless function in `api/index.js` and this file is not used.
const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectToDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
