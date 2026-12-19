import { createApp } from './app.js';
import { config } from './config.js';
import { initDatabase } from './db.js';

async function main() {
  const dbStatus = await initDatabase();
  if (dbStatus.ok) {
    console.log(
      `[MySQL] Connected and verified "${config.db.database}" at ${config.db.host}:${config.db.port}`,
    );
  } else {
    console.warn(`[MySQL] Warning: ${dbStatus.message}`);
  }

  const app = createApp();
  app.listen(config.port, () => {
    console.log(`[API] Express.js server listening on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error('[API] Failed to start server:', err);
  process.exit(1);
});
