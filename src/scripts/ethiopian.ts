// The site keeps time by the Ethiopian calendar (Zacc, 20 Nov 2026): 12 months of 30 days and a
// 13th month, Pagume, of 5 days (6 in the year before a Gregorian leap year); the year starts on
// 1 Meskerem (11 September, or 12 September before a Gregorian leap year) and runs 7 to 8 years
// behind the Gregorian count. Shown dates carry "E.C." (Ethiopian Calendar, joined to the year by a
// no-break space) so nobody mistakes the year.
//
// Kept in the Gregorian calendar on purpose: dates that must match a document in the outside world
// (Zacc's certificates on About, the privacy notice and the copyright line), and dates for machines
// (the `datetime` attribute of <time>, structured data, RSS, the sitemap), which are always ISO.
// Works on the server and in the browser; no dependencies.

export const MONTHS = ["Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit", "Megabit", "Miyazya", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume"];

export interface EthiopianDate { year: number; month: number; day: number } // month 1 to 13

/** Julian Day Number of a Gregorian date (month 1 to 12). */
function jdn(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

/** A Gregorian date (month 1 to 12) in the Ethiopian calendar. */
export function fromGregorian(y: number, m: number, d: number): EthiopianDate {
  const days = jdn(y, m, d) - 1723856; // counted from 365 days before 1 Meskerem of year 1 (Julian Day 1724221)
  const r = ((days % 1461) + 1461) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  return {
    year: 4 * Math.floor(days / 1461) + Math.floor(r / 365) - Math.floor(r / 1460),
    month: Math.floor(n / 30) + 1,
    day: (n % 30) + 1,
  };
}

/**
 * A moment as an Ethiopian date. `utc` reads the date as stored (content dates are plain days,
 * kept at midnight UTC); otherwise the visitor's own local day is used.
 */
export function ethiopian(date: Date, utc = false): EthiopianDate {
  return utc
    ? fromGregorian(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())
    : fromGregorian(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/** "11 Hidar 2019 E.C." */
export function ecDate(date: Date, utc = false): string {
  const e = ethiopian(date, utc);
  return `${e.day} ${MONTHS[e.month - 1]} ${e.year}\u00a0E.C.`;
}

/** "2026-11-20" (a stored day) as "11 Hidar 2019 E.C." */
export function ecDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const e = fromGregorian(y, m, d);
  return `${e.day} ${MONTHS[e.month - 1]} ${e.year}\u00a0E.C.`;
}

/** "2019 E.C." */
export function ecYear(date: Date, utc = false): string {
  return `${ethiopian(date, utc).year}\u00a0E.C.`;
}

/**
 * A span of Gregorian years written in content ("2026", "2025–2026") as Ethiopian years. A Gregorian
 * year overlaps two Ethiopian ones, so "2026" becomes "2018–2019 E.C.". Anything else is returned as is.
 */
export function ecPeriod(period: string): string {
  const years = period.match(/\b(19|20)\d\d\b/g);
  if (!years || !/^[\s\d–-]+$/.test(period)) return period;
  const first = Number(years[0]) - 8, last = Number(years[years.length - 1]) - 7;
  return `${first}–${last}\u00a0E.C.`;
}
