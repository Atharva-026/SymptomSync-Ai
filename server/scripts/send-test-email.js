require('dotenv').config();
const { sendEmail } = require('../services/emailService');

const to = process.argv[2] || process.env.EMAIL_REDIRECT_TO || process.env.EMAIL_USER;

sendEmail({
  email: to,
  subject: 'SymptomSync AI test email',
  html: '<p>If you can read this, email sending works.</p>'
})
  .then(() => {
    console.log('Sent to', to);
    process.exit(0);
  })
  .catch((err) => {
    console.error('Failed:', err.message);
    process.exit(1);
  });