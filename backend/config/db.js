import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase() {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(env.mongodbUri, {
    serverSelectionTimeoutMS: 8000,
  });
  console.log(`[mongodb] Connected to ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
