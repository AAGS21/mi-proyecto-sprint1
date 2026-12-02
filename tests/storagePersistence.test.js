import { it, expect, vi } from 'vitest';
import { mkdtemp, rm } from 'fs/promises';
import path from 'path';
import { tmpdir } from 'os';
import * as users from '../src/data/userRepo.js';
import * as tickets from '../src/data/ticketRepo.js';

it('conserva usuarios y tickets al cerrar y reabrir el mismo archivo SQLite', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'sprint3-persistence-'));
  const databasePath = path.join(directory, 'nested', 'data.sqlite');
  let usersOpen = false;
  let ticketsOpen = false;
  vi.stubEnv('DB_PATH', databasePath);

  try {
    // Los módulos ya están importados: init debe resolver ahora la ruta.
    await users.init(); usersOpen = true;
    await tickets.init(); ticketsOpen = true;
    const user = await users.create({ email: 'persistence@example.invalid', name: 'Persistencia' });
    const ticket = await tickets.create({ userId: user.id, title: 'Ticket persistente', description: 'Prueba', priority: 'media' });

    await users._close(); usersOpen = false;
    await tickets._close(); ticketsOpen = false;
    await users.init(); usersOpen = true;
    await tickets.init(); ticketsOpen = true;

    expect(await users.findById(user.id)).toMatchObject({ email: user.email, name: user.name });
    expect(await tickets.findById(ticket.id)).toMatchObject({ user_id: user.id, title: ticket.title, status: 'abierto' });
  } finally {
    try {
      if (usersOpen) await users._close();
      if (ticketsOpen) await tickets._close();
    } finally {
      vi.unstubAllEnvs();
      const target = path.resolve(directory);
      if (path.dirname(target) !== path.resolve(tmpdir()) || !path.basename(target).startsWith('sprint3-persistence-')) {
        throw new Error('La limpieza solo puede eliminar el directorio temporal de esta prueba');
      }
      await rm(target, { recursive: true, force: true });
    }
  }
});
