import mongoose from 'mongoose';

let lastDbError = '';

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export function getLastDatabaseError() {
  return lastDbError;
}

export async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) {
    lastDbError = 'MONGODB_URI environment variable is not set.';
    throw new Error(lastDbError);
  }
  mongoose.set('strictQuery', true);
  mongoose.set('bufferCommands', false);
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 6000,
      socketTimeoutMS: 20000,
    });
    lastDbError = '';
    return mongoose.connection;
  } catch (err) {
    lastDbError = err?.message || 'Unable to connect to MongoDB.';
    throw err;
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
