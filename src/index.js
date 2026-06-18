import 'dotenv/config';
import { connect } from './config/db.js';
import { createApp } from './server.js';
import { seedUsers } from './seed.js';

const PORT = process.env.PORT || 3000;

/**
 * Entry point: connects to Mongo, seeds example users, builds the app and listens.
 */
async function main() {
  const uri = await connect();
  // eslint-disable-next-line no-console
  console.log(`Mongo connected: ${uri}`);

  const users = await seedUsers();
  console.log('\nExample users (use the id as a token: "Authorization: Bearer <id>"):');
  users.forEach((u) => console.log(`  - ${u.name.padEnd(16)} ${u.id}`));
  console.log('');

  const app = createApp();
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`API listening at http://localhost:${PORT}/api`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start:', err);
  process.exit(1);
});
