import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

/**
 * MongoDB connection.
 *
 * To avoid depending on a local Mongo install or Docker, we use
 * `mongodb-memory-server`: it spins up an ephemeral in-memory Mongo instance.
 * The first run downloads the mongod binary (requires network); afterwards it is cached.
 *
 * If you prefer a real Mongo instance, set the MONGODB_URI env var and it will be used instead.
 */
let memoryServer = null;

async function connect() {
  let uri = process.env.MONGODB_URI;

  if (!uri) {
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);

  return uri;
}

async function disconnect() {
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export { connect, disconnect };
