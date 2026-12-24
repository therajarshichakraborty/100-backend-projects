import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOG_DIR = process.env.LOG_DIR
  ? path.resolve(process.env.LOG_DIR)
  : path.resolve(__dirname, '..', 'logs');

if (!fs.existsSync(LOG_DIR)) {
  console.log('No logs directory found.');
  process.exit(0);
}

let removed = 0;
for (const entry of fs.readdirSync(LOG_DIR)) {
  if (entry === '.gitkeep') continue;
  fs.rmSync(path.join(LOG_DIR, entry), { recursive: true, force: true });
  removed += 1;
}

console.log(`Cleaned ${removed} item(s) from ${LOG_DIR}`);
