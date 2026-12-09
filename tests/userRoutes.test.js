import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';

vi.mock('../src/logic/emailService.js', () => ({ sendConfirmationEmail: vi.fn() }));

import userRoutes from '../src/api/userRoutes.js';
import { sendConfirmationEmail } from '../src/logic/emailService.js';
import * as repo from '../src/data/userRepo.js';

const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);
const registration = { email: 'registration@example.invalid', name: 'Prueba', password: 'synthetic-password' };

beforeEach(async () => {
  sendConfirmationEmail.mockReset();
  sendConfirmationEmail.mockResolvedValue(undefined);
  await repo.init();
  await repo._reset();
});

afterEach(async () => {
  await repo._close();
});

describe('POST /api/users', () => {
  it('devuelve los datos públicos y envía el token por el servicio de correo', async () => {
    const response = await request(app).post('/api/users').send(registration);
    const user = await repo.findByEmail(registration.email);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: user.id, email: registration.email });
    expect(response.body).not.toHaveProperty('confirmToken');
    expect(user.confirm_token).toEqual(expect.any(String));
    expect(sendConfirmationEmail).toHaveBeenCalledTimes(1);
    expect(sendConfirmationEmail).toHaveBeenCalledWith(registration.email, user.confirm_token);
    expect(JSON.stringify(response.body)).not.toContain(user.confirm_token);
  });

  it('conserva el error de validación sin enviar un correo', async () => {
    const response = await request(app).post('/api/users').send({ ...registration, password: '123' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'La contraseña debe tener al menos 6 caracteres' });
    expect(sendConfirmationEmail).not.toHaveBeenCalled();
  });

  it('rechaza un correo duplicado sin volver a enviar la confirmación', async () => {
    await request(app).post('/api/users').send(registration);
    const response = await request(app).post('/api/users').send(registration);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Ya existe un usuario con ese email' });
    expect(sendConfirmationEmail).toHaveBeenCalledTimes(1);
  });

  it('no expone detalles del envío ni el token cuando el servicio de correo falla', async () => {
    sendConfirmationEmail.mockImplementation(async (_email, token) => {
      throw new Error(`Error simulado del proveedor: ${token}`);
    });
    const response = await request(app).post('/api/users').send(registration);
    const user = await repo.findByEmail(registration.email);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: 'No se pudo enviar el correo de confirmación' });
    expect(JSON.stringify(response.body)).not.toContain(user.confirm_token);
    expect(user.confirmed).toBe(0);
  });
});
