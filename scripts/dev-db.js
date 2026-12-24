import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri('urban_legends');
const adminEmail = 'curator@urbanlegends.ph';
const adminPassword = `ul-${Math.random().toString(36).slice(2, 10)}`;

fs.writeFileSync(
  '.dev-state.json',
  JSON.stringify({ uri, adminEmail, adminPassword }, null, 2)
);

console.log(`Memory MongoDB: ${uri}`);

const api = spawn('node', ['server/index.js'], {
  env: { ...process.env, MONGODB_URI: uri, PORT: '5020' },
  stdio: 'inherit',
});

const seed = spawn('node', ['server/seed.js'], {
  env: { ...process.env, MONGODB_URI: uri, ADMIN_EMAIL: adminEmail, ADMIN_PASSWORD: adminPassword },
  stdio: 'inherit',
});

function shutdown() {
  seed.kill();
  api.kill();
  mongod.stop().catch(() => {});
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);