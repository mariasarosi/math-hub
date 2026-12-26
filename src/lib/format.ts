const number = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 2 });
const grade = new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "long", timeZone: "Europe/Bucharest" });

export const formatNumber = (value: number) => number.format(value);
export const formatGrade = (value: number) => grade.format(value);
export const formatDate = (value: Date) => date.format(value);

/** Romanian plural: 1 lecție, 5 lecții, 25 de lecții. */
export function count(n: number, one: string, many: string) {
  if (n === 1) return `1 ${one}`;
  const lastTwo = n % 100;
  const needsDe = n !== 0 && (lastTwo === 0 || lastTwo >= 20);
  return `${n} ${needsDe ? "de " : ""}${many}`;
}

export const percent = (part: number, whole: number) => (whole === 0 ? 0 : Math.round((100 * part) / whole));

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).map((word) => word[0]).slice(0, 2).join("").toUpperCase();
