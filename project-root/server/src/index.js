import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { createApp } from './app.js';

import { ADMIN_PASSWORD, ADMIN_USERNAME } from './config.js';
import { store } from './storage/index.js';

const port = Number(process.env.PORT || 3001);
const app = createApp();

async function ensureAdminUser() {
  const db = await store.read();
  const exists = db.users?.some((u) => u.username === ADMIN_USERNAME);
  if (exists) return;

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await store.write(async (next) => {
    next.users.push({ username: ADMIN_USERNAME, passwordHash, role: 'admin' });
    return next;
  });
}

await ensureAdminUser();

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${port}`);
});
