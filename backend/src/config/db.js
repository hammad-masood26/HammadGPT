import mongoose from 'mongoose';

// Serverless functions are stateless and can be invoked concurrently, so we
// cache the connection promise on the module/global scope and reuse it across
// invocations instead of opening a new connection every time.
let cached = global.__mongoose;
if (!cached) {
  cached = global.__mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not set');
  }

  // Reuse an already-established connection.
  if (cached.conn) {
    return cached.conn;
  }

  mongoose.set('strictQuery', true);

  // Reuse an in-flight connection attempt so concurrent invocations don't each
  // open their own socket.
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        autoIndex: true,
        // Fail fast instead of hanging the serverless invocation.
        serverSelectionTimeoutMS: 10000,
      })
      .then((m) => {
        console.log('Connected to MongoDB');
        return m;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Reset so the next invocation can retry instead of caching a failure.
    cached.promise = null;
    console.error('MongoDB connection error:', error);
    throw error;
  }

  return cached.conn;
}
