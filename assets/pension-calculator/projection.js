export const defaults = Object.freeze({ age: '', retire: '67', balance: '', deposit: '', target: '', rate: '3.74', factor: '200' });
export const example = Object.freeze({ ...defaults, age: '37', balance: '150000', deposit: '1500', target: '7000' });
export const fields = {
  age: { min: 18, max: 85, integer: true, label: 'גיל היום', hint: 'בשנים מלאות', error: 'יש להזין גיל שלם בין 18 ל-85.' },
  retire: { min: 60, max: 85, integer: true, label: 'גיל תחילת הקצבה', hint: 'גיל להדמיה, לא גיל הזכאות האישי', error: 'יש להזין גיל שלם בין 60 ל-85.' },
  balance: { min: 0, max: 1e9, label: 'חיסכון פנסיוני קיים', hint: 'היתרה הצבורה לפי הדוח האחרון', symbol: '₪', error: 'יש להזין סכום בין 0 למיליארד ש״ח.' },
  deposit: { min: 0, max: 1e6, label: 'הפקדה חודשית נטו לחיסכון', hint: 'החלק שמתווסף לצבירה, אחרי דמי ניהול מהפקדה ועלות ביטוח', symbol: '₪', error: 'יש להזין סכום בין 0 למיליון ש״ח.' },
  target: { min: 1, max: 1e6, label: 'קצבה חודשית רצויה ברוטו', hint: 'לפני מס ובערכי היום', symbol: '₪', error: 'יש להזין יעד בין 1 למיליון ש״ח.' },
  rate: { min: -20, max: 20, label: 'תשואה שנתית ריאלית נטו', hint: 'אחרי אינפלציה ודמי ניהול מצבירה', symbol: '%', error: 'יש להזין תשואה בין מינוס 20 ל-20 אחוזים.' },
  factor: { min: 1, max: 1000, label: 'מקדם המרה לקצבה', hint: '200 לצורך הדוגמה בלבד. אפשר להזין מקדם מהקרן.', error: 'יש להזין מקדם בין 1 ל-1,000.' },
};
export function validate(raw, mode) {
  const values = {}, errors = {};
  for (const key of ['age', 'retire', 'balance', mode, 'rate', 'factor']) {
    const field = fields[key];
    const txt = raw[key].trim();
    const validShape = /^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(txt);
    const value = Number(txt.replace(/,/g, ''));
    if (!validShape || !Number.isFinite(value) || value < field.min || value > field.max || (field.integer && !Number.isInteger(value))) errors[key] = field.error;
    else values[key] = value;
  }
  if (!errors.age && !errors.retire && values.retire < values.age) errors.retire = 'גיל תחילת הקצבה לא יכול להיות נמוך מהגיל היום.';
  return { values, errors };
}
export function project(v, mode) {
  const years = v.retire - v.age;
  const months = years * 12;
  const logRate = Math.log1p(v.rate / 100) / 12;
  const growth = Math.exp(months * logRate);
  const annuity = logRate === 0 ? months : Math.expm1(months * logRate) / Math.expm1(logRate);
  const existing = v.balance * growth;
  if (mode === 'target') {
    const targetCapital = v.target * v.factor;
    const shortfall = Math.max(0, targetCapital - existing);
    const needed = shortfall === 0 ? 0 : annuity > 0 ? Math.ceil(shortfall / annuity) : null;
    return { years, growth, annuity, existing, targetCapital, needed, shortfall, pensionWithoutDeposits: existing / v.factor };
  }
  const future = v.deposit * annuity;
  const capital = existing + future;
  return { years, growth, annuity, existing, future, capital, pension: capital / v.factor };
}
