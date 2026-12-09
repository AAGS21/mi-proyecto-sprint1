import { it, expect, vi } from 'vitest';

const { openedPaths } = vi.hoisted(() => ({ openedPaths: [] }));

vi.mock('sqlite3', async (importOriginal) => {
  const sqlite3 = (await importOriginal()).default;
  return {
    default: {
      ...sqlite3,
      Database: function (filename, callback) {
        openedPaths.push(filename);
        // Una regresión debe fallar antes de abrir cualquier archivo real.
        if (filename !== ':memory:') {
          throw new Error('Las pruebas no pueden abrir una base de datos en disco');
        }
        return new sqlite3.Database(filename, callback);
      },
    },
  };
});

import * as repo from '../src/data/userRepo.js';

it('configura la base en memoria antes de importar el repositorio y ejecutar _reset', async () => {
  let initialized = false;
  try {
    await repo.init();
    initialized = true;
    expect(openedPaths).toEqual([':memory:']);
    await repo.create({ email: 'isolation@example.invalid', name: 'Prueba' });
    expect(await repo.findAll()).toHaveLength(1);
    await repo._reset();
    expect(await repo.findAll()).toEqual([]);
  } finally {
    if (initialized) await repo._close();
  }
});
