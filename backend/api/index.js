import app from '../src/app.js';

// Vercel serverless entry point. The Express app is a valid (req, res) handler,
// so we simply re-export it. The DB connection is established lazily inside the
// app middleware (see src/app.js) and cached across invocations.
export default app;
