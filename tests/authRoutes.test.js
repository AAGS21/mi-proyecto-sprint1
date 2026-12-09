import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';

vi.mock('../src/logic/emailService.js', () => ({ sendConfirmationEmail: vi.fn() }));

import authRoutes from '../src/api/authRoutes.js';
import { sendConfirmationEmail } from '../src/logic/emailService.js';
import * as repo from '../src/data/userRepo.js';

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

const sampleUser = {
  email: 'sergio@example.invalid',
  name: 'Sergio',
  password: 'password123',
};

beforeEach(async () => {
  sendConfirmationEmail.mockReset();
  sendConfirmationEmail.mockResolvedValue(undefined);
  await repo.init();
  await repo._reset();
});

afterEach(async () => {
  await repo._close();
});

describe('POST /api/auth/register y /resend-confirmation', () => {
  it('registra sin exponer el token y devuelve 500 genérico si falla el envío SMTP', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    sendConfirmationEmail.mockImplementation(async (_to, token) => {
      throw new Error(`SMTP fallo interno: ${token}`);
    });

    try {
      const res = await request(app).post('/api/auth/register').send(sampleUser);
      const saved = await repo.findByEmail(sampleUser.email);

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'No se pudo enviar el correo de confirmación' });
      expect(JSON.stringify(res.body)).not.toContain(saved.confirm_token);
    } finally {
      errSpy.mockRestore();
    }
  });

  it('permite reenviar la confirmación a una cuenta pendiente rotando el token sin exponerlo', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);
    const firstToken = (await repo.findByEmail(sampleUser.email)).confirm_token;

    const res = await request(app)
      .post('/api/auth/resend-confirmation')
      .send({ email: sampleUser.email });
    const secondToken = (await repo.findByEmail(sampleUser.email)).confirm_token;

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
    expect(secondToken).not.toBe(firstToken);
    expect(sendConfirmationEmail).toHaveBeenLastCalledWith(sampleUser.email, secondToken);
  });

  it('rechaza reenvío si la cuenta ya está confirmada o no existe', async () => {
    const missing = await request(app)
      .post('/api/auth/resend-confirmation')
      .send({ email: 'noexiste@example.invalid' });
    expect(missing.status).toBe(400);

    await request(app).post('/api/auth/register').send(sampleUser);
    const saved = await repo.findByEmail(sampleUser.email);
    await request(app).get(`/api/auth/confirm/${saved.confirm_token}`);

    const confirmed = await request(app)
      .post('/api/auth/resend-confirmation')
      .send({ email: sampleUser.email });
    expect(confirmed.status).toBe(400);
    expect(confirmed.body.error).toContain('confirmada');
  });
});
