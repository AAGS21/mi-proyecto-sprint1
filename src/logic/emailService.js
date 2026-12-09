// Servicio de correo transaccional.
import nodemailer from 'nodemailer';

const getSmtpHost = () => (process.env.SMTP_HOST || '').trim();

const isSmtpConfigured = () => {
  const host = getSmtpHost();
  return Boolean(host) && host.toLowerCase() !== 'changeme';
};

const isProductionEnv = () =>
  process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';

const buildTransporter = () => {
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  return nodemailer.createTransport({
    host: getSmtpHost(),
    port,
    secure,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
};

export const sendConfirmationEmail = async (to, token) => {
  const url = `${process.env.APP_URL || 'http://localhost:3000'}/api/auth/confirm/${token}`;

  if (!isSmtpConfigured()) {
    if (isProductionEnv()) {
      throw new Error('Servicio SMTP no configurado en producción (falta SMTP_HOST)');
    }
    console.log(`[DEV] Confirmación para ${to}: ${url}`);
    return;
  }

  const transporter = buildTransporter();
  await transporter.sendMail({
    from: process.env.MAIL_FROM || 'no-reply@example.com',
    to,
    subject: 'Confirma tu cuenta',
    html: `<p>Confirma tu cuenta: <a href="${url}">${url}</a></p>`,
  });
};
