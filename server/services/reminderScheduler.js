const Appointment = require('../models/Appointment');
const notifications = require('./notifications');

const tzOffsetMinutes = () => {
  const n = Number(process.env.APP_TZ_OFFSET_MINUTES);
  return Number.isFinite(n) ? n : 330;
};
const leadMinutes = () => {
  const n = Number(process.env.REMINDER_LEAD_MINUTES);
  return Number.isFinite(n) && n > 0 ? n : 15;
};

// "2026-12-14" + "9:30 AM" -> UTC milliseconds, reading the time in the app's timezone
const parseStart = (date, time) => {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '');
  const t = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((time || '').trim());
  if (!d || !t) return null;
  let hours = Number(t[1]) % 12;
  if (t[3].toUpperCase() === 'PM') hours += 12;
  return Date.UTC(Number(d[1]), Number(d[2]) - 1, Number(d[3]), hours, Number(t[2])) - tzOffsetMinutes() * 60000;
};

const dayString = (ms) => new Date(ms + tzOffsetMinutes() * 60000).toISOString().slice(0, 10);

const tick = async () => {
  const now = Date.now();
  const days = [dayString(now), dayString(now + 24 * 60 * 60 * 1000)];

  const candidates = await Appointment.find({
    status: 'scheduled',
    reminderSentAt: null,
    date: { $in: days }
  }).select('date time');

  for (const apt of candidates) {
    const start = parseStart(apt.date, apt.time);
    if (start == null) continue;

    const minutesLeft = (start - now) / 60000;
    if (minutesLeft > leadMinutes() || minutesLeft < -5) continue;

    // Claim first so a restart or a second instance never sends it twice
    const claimed = await Appointment.findOneAndUpdate(
      { _id: apt._id, reminderSentAt: null },
      { $set: { reminderSentAt: new Date() } }
    );
    if (claimed) notifications.appointmentReminder({ appointmentId: apt._id });
  }
};

exports.start = () => {
  if (process.env.REMINDERS_ENABLED === 'false') return;
  setInterval(() => {
    tick().catch((err) => console.error('Reminder check failed:', err.message));
  }, 60 * 1000);
  console.log(`Appointment reminders: ON (${leadMinutes()} minutes before)`);
};