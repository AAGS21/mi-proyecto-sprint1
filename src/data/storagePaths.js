import path from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync } from 'fs';

const defaultDatabasePath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'data.sqlite');

export const resolveDatabasePath = () => process.env.DB_PATH || defaultDatabasePath;

export const ensureDatabaseDirectory = (databasePath) => {
  if (databasePath !== ':memory:') {
    mkdirSync(path.dirname(path.resolve(databasePath)), { recursive: true });
  }
};

export const resolveSessionDirectory = () => {
  const databasePath = resolveDatabasePath();
  return path.resolve(process.env.SESSION_DB_DIR || path.dirname(
    databasePath === ':memory:' ? defaultDatabasePath : path.resolve(databasePath)
  ));
};
