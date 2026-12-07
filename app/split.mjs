export function splitBill(amount, people) {
  if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(amount) || !/^\d{1,4}$/.test(people)) {
    return null;
  }

  const count = Number(people);
  if (count < 1 || count > 1000) return null;

  const [dollars, fraction = ''] = amount.split('.');
  const cents = Number(dollars) * 100 + Number(fraction.padEnd(2, '0'));
  const base = Math.floor(cents / count);
  const extra = cents % count;
  return { base, extra, count };
}
