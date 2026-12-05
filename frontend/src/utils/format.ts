export function formatCurrency(
  amount: string | number,
  currency: string
): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 4
  }).format(Number(amount));
}

export function formatDate(
  date: string,
  timezone = "Asia/Kolkata"
): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: timezone
  }).format(new Date(date));
}

export function localDateTime(): string {
  const now = new Date();

  const offset =
    now.getTimezoneOffset() * 60000;

  return new Date(
    now.getTime() - offset
  ).toISOString().slice(0, 16);
}