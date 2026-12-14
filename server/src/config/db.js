import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

// Optional: some Windows/ISP DNS resolvers refuse the SRV lookups that "mongodb+srv://" URIs need
// (querySrv ECONNREFUSED). DNS_SERVERS=8.8.8.8,1.1.1.1 makes Node use those resolvers instead.
if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean));
}

export async function connectDatabase(uri = env.mongoUri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
