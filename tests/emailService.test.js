import { afterEach, describe, it, expect, vi } from 'vitest';

const { createTransportMock, sendMailMock } = vi.hoisted(() => {
  const sendMailMock = vi.fn();
  const createTransportMock = vi.fn(() => ({ sendMail: sendMailMock }));
  return { createTransportMock, sendMailMock };
});

vi.mock('nodemailer', () => ({
  default: { createTransport: createTransportMock },
}));

import { sendConfirmationEmail } from '../src/logic/emailService.js';

afterEach(() => {
  vi.unstubAllEnvs();
  createTransportMock.mockClear();
  sendMailMock.mockReset();
});

describe('emailService', () => {
  it('lee las variables SMTP en el momento del envío (tras dotenv.config)', async () => {
    vi.stubEnv('SMTP_HOST', 'smtp.example.invalid');
    vi.stubEnv('SMTP_PORT', '587');
    vi.stubEnv('SMTP_USER', 'user@example.invalid');
    vi.stubEnv('SMTP_PASS', 'secret');
    vi.stubEnv('MAIL_FROM', 'noreply@example.invalid');
    vi.stubEnv('APP_URL', 'https://app.example.invalid');
    sendMailMock.mockResolvedValue({ messageId: 'ok' });

    await sendConfirmationEmail('dest@example.invalid', 'tok-123');

    expect(createTransportMock).toHaveBeenCalledWith({
      host: 'smtp.example.invalid',
      port: 587,
      secure: false,
      auth: { user: 'user@example.invalid', pass: 'secret' },
    });
    expect(sendMailMock).toHaveBeenCalledWith(expect.objectContaining({
      from: 'noreply@example.invalid',
      to: 'dest@example.invalid',
      html: expect.stringContaining('https://app.example.invalid/api/auth/confirm/tok-123'),
    }));
  });

  it('activa secure=true automáticamente cuando SMTP_PORT es 465', async () => {
    vi.stubEnv('SMTP_HOST', 'smtp.example.invalid');
    vi.stubEnv('SMTP_PORT', '465');
    vi.stubEnv('SMTP_USER', '');
    sendMailMock.mockResolvedValue({ messageId: 'ok' });

    await sendConfirmationEmail('dest@example.invalid', 'tok-465');

    expect(createTransportMock).toHaveBeenCalledWith(expect.objectContaining({
      port: 465,
      secure: true,
    }));
  });

  it('lanza error en producción si SMTP_HOST no está configurado', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SMTP_HOST', '');

    await expect(sendConfirmationEmail('dest@example.invalid', 'tok-prod'))
      .rejects.toThrow('SMTP');
    expect(createTransportMock).not.toHaveBeenCalled();
  });

  it('lanza error en Render si SMTP_HOST falta o sigue en changeme aunque NODE_ENV no sea production', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('RENDER', 'true');
    vi.stubEnv('SMTP_HOST', 'changeme');

    await expect(sendConfirmationEmail('dest@example.invalid', 'tok-render'))
      .rejects.toThrow('SMTP');
    expect(createTransportMock).not.toHaveBeenCalled();
  });

  it('usa fallback de consola en desarrollo cuando falta SMTP_HOST', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('RENDER', '');
    vi.stubEnv('SMTP_HOST', '');
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    try {
      await sendConfirmationEmail('dev@example.invalid', 'tok-dev');
      expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('/api/auth/confirm/tok-dev'));
      expect(createTransportMock).not.toHaveBeenCalled();
    } finally {
      logSpy.mockRestore();
    }
  });
});
