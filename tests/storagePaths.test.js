import { afterEach, it, expect, vi } from 'vitest';
import path from 'path';
import { resolveDatabasePath, resolveSessionDirectory } from '../src/data/storagePaths.js';

afterEach(() => vi.unstubAllEnvs());

it('mantiene la ruta local por defecto cuando no se configura DB_PATH', () => {
  vi.stubEnv('DB_PATH', '');
  vi.stubEnv('SESSION_DB_DIR', '');
  expect(resolveDatabasePath()).toBe(path.resolve('data.sqlite'));
  expect(resolveSessionDirectory()).toBe(path.resolve('.'));
});

it('sitúa las sesiones junto a la base de datos configurada por defecto', () => {
  const databasePath = path.resolve('configured-volume', 'data.sqlite');
  vi.stubEnv('DB_PATH', databasePath);
  vi.stubEnv('SESSION_DB_DIR', '');
  expect(resolveSessionDirectory()).toBe(path.dirname(databasePath));
});

it('permite configurar por separado el directorio de sesiones', () => {
  const sessionDirectory = path.resolve('configured-sessions');
  vi.stubEnv('DB_PATH', path.resolve('configured-volume', 'data.sqlite'));
  vi.stubEnv('SESSION_DB_DIR', sessionDirectory);
  expect(resolveSessionDirectory()).toBe(sessionDirectory);
});
