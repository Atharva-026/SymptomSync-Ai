const nodemailer = require('nodemailer');

const provider = () =>
  (process.env.EMAIL_PROVIDER || (process.env.BREVO_API_KEY ? 'brevo' : 'smtp')).toLowerCase();
const fromName = () => process.env.EMAIL_FROM_NAME || 'SymptomSync AI';
const fromAddress = () => process.env.EMAIL_FROM || process.env.EMAIL_USER || '';

let transporter;
const getTransporter = () => {
  if (!transporter) {
    const port = Number(process.env.EMAIL_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
  }
  return transporter;
};

const stripHtml = (html = '') =>
  html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const sendViaSmtp = ({ to, subject, html, text, attachments }) =>
  getTransporter().sendMail({
    from: `"${fromName()}" <${fromAddress()}>`,
    to,
    subject,
    html,
    text,
    attachments: (attachments || []).map((a) => ({
      filename: a.filename,
      content: a.content,
      contentType: a.contentType
    }))
  });

// HTTPS API, used on hosts that block SMTP ports (for example Render's free tier)
const sendViaBrevo = async ({ to, subject, html, text, attachments }) => {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      accept: 'application/json'
    },
    body: JSON.stringify({
      sender: { name: fromName(), email: fromAddress() },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
      attachment: attachments?.length
        ? attachments.map((a) => ({ name: a.filename, content: a.content.toString('base64') }))
        : undefined
    })
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Brevo error ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json().catch(() => ({}));
};

// options: { email (or to), subject, html, text?, attachments?: [{ filename, content: Buffer, contentType }] }
exports.sendEmail = async (options) => {
  const target = options.email || options.to;
  if (!target) throw new Error('Email recipient is missing');

  // While testing, send everything to one inbox instead of real users
  const redirect = process.env.EMAIL_REDIRECT_TO;
  const payload = {
    to: redirect || target,
    subject: redirect ? `[for ${target}] ${options.subject}` : options.subject,
    html: options.html,
    text: options.text || stripHtml(options.html),
    attachments: options.attachments
  };

  const info = provider() === 'brevo' ? await sendViaBrevo(payload) : await sendViaSmtp(payload);
  console.log(`Email sent to ${payload.to} via ${provider()}: ${options.subject}`);
  return info;
};

// Kept for older callers
exports.sendAppointmentReminder = async (appointment) => {
  const html = `
    <h2>Appointment Reminder</h2>
    <p>Date: ${appointment.date}</p>
    <p>Time: ${appointment.time}</p>
    <p>Please join the video call 5 minutes early.</p>`;
  await exports.sendEmail({
    email: appointment.patient.email,
    subject: 'Appointment Reminder - SymptomSync AI',
    html
  });
};