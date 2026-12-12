const crypto = require('crypto');

const keyId = () => process.env.RAZORPAY_KEY_ID || '';
const keySecret = () => process.env.RAZORPAY_KEY_SECRET || '';

exports.isEnabled = () => Boolean(keyId() && keySecret());
exports.getKeyId = keyId;

// Creates an order on Razorpay (amount is sent in paise)
exports.createOrder = async ({ amountRupees, receipt, notes }) => {
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${Buffer.from(`${keyId()}:${keySecret()}`).toString('base64')}`
    },
    body: JSON.stringify({
      amount: Math.round(amountRupees * 100),
      currency: 'INR',
      receipt,
      notes
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error?.description || 'Could not create the payment order');
    err.status = 502;
    throw err;
  }
  return data;
};

// Razorpay signs "order_id|payment_id" with the key secret
exports.verifySignature = ({ orderId, paymentId, signature }) => {
  if (!orderId || !paymentId || typeof signature !== 'string') return false;
  const expected = crypto
    .createHmac('sha256', keySecret())
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};