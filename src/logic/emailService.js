// Servicio de correo transaccional.
import nodemailer from 'nodemailer';

const buildTransporter = () => {
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
};

export const sendConfirmationEmail = async (to, token) => {
  const url = `${process.env.APP_URL || 'http://localhost:3000'}/api/auth/confirm/${token}`;

  if (!process.env.SMTP_HOST) {
    if (process.env.NODE_ENV === 'production') {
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
