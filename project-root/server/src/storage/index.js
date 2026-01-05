import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JsonStore } from './jsonStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const store = new JsonStore({
  dataDir: process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.join(__dirname, '../../data')
});
