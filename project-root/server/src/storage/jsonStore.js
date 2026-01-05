import fs from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_DATA = {
  users: [],
  tasks: []
};

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function readJson(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err && err.code === 'ENOENT') return null;
    throw err;
  }
}

async function writeJsonAtomic(filePath, data) {
  const dir = path.dirname(filePath);
  const tmpPath = path.join(dir, `${path.basename(filePath)}.tmp`);
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}

export class JsonStore {
  constructor({ dataDir }) {
    this.dataDir = dataDir;
    this.filePath = path.join(this.dataDir, 'db.json');
    this._queue = Promise.resolve();
  }

  async _init() {
    await ensureDir(this.dataDir);
    const existing = await readJson(this.filePath);
    if (!existing) {
      await writeJsonAtomic(this.filePath, DEFAULT_DATA);
    }
  }

  async read() {
    await this._init();
    const data = await readJson(this.filePath);
    return data || structuredClone(DEFAULT_DATA);
  }

  async write(mutatorFn) {
    const run = async () => {
      await this._init();
      const current = (await readJson(this.filePath)) || structuredClone(DEFAULT_DATA);
      const next = await mutatorFn(structuredClone(current));
      await writeJsonAtomic(this.filePath, next);
      return next;

    };

    // Ensure the queue continues even if a previous write failed.
    this._queue = this._queue.then(run, run);
    return this._queue;
  }
}
