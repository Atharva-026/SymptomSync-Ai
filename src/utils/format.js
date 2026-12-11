export const inr = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(n) || 0);

export const shortDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

export const STATUS_VARIANT = {
  pending: 'warning',
  paid: 'success',
  refunded: 'secondary',
  cancelled: 'dark'
};