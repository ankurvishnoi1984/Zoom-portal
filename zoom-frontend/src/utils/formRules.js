export const filled = (value) => String(value ?? "").trim().length > 0;

export const mobileOk = (value) => /^[0-9]{10}$/.test(String(value ?? "").trim());

export const durationOk = (value) => {
  const minutes = Number(value);
  return Number.isFinite(minutes) && minutes > 0 && minutes <= 45;
};

export const endAfterStart = (start, end) => {
  if (!start || !end) return false;
  return new Date(end).getTime() > new Date(start).getTime();
};
