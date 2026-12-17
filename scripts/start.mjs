import { fileURLToPath } from 'node:url';

if (process.env.RAILWAY_ENVIRONMENT_ID) {
  await import('./start-volume.mjs');
} else {
  const cli = new URL('../node_modules/next/dist/bin/next', import.meta.url);
  process.argv = [process.execPath, fileURLToPath(cli), 'start', '--hostname', '127.0.0.1', ...process.argv.slice(2)];
  await import(cli);
}
