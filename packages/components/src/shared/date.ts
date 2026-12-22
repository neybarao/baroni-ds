// Calendar date helpers shared by baroni-calendar and baroni-date-picker.
// Dates are plain calendar days: Date objects at local noon, so daylight saving changes never move them to
// another day. Values cross the API as ISO strings (YYYY-MM-DD).

/** A calendar day at local noon. Month is 0-based, as in Date. Out-of-range days roll over like Date. */
export const day = (y: number, m: number, d: number): Date => new Date(y, m, d, 12);

/** "2026-12-22" -> Date, or null when the text is not a real date in that format. */
export function parseISODate(text: string | null | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((text ?? '').trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])];
  const date = day(y, mo, d);
  return date.getFullYear() === y && date.getMonth() === mo && date.getDate() === d ? date : null;
}

/** Date -> "2026-12-22". */
export function toISODate(date: Date): string {
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${p(date.getFullYear(), 4)}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export const sameDay = (a: Date | null, b: Date | null): boolean => !!a && !!b && toISODate(a) === toISODate(b);
export const addDays = (date: Date, n: number): Date => day(date.getFullYear(), date.getMonth(), date.getDate() + n);
export const daysInMonth = (y: number, m: number): number => day(y, m + 1, 0).getDate();

/** Same day of the month `n` months later, kept inside the target month (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(date: Date, n: number): Date {
  const y = date.getFullYear();
  const m = date.getMonth() + n;
  const target = day(y, m, 1);
  return day(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), daysInMonth(target.getFullYear(), target.getMonth())));
}

/** Keeps `date` between `min` and `max` (either may be null). */
export function clampDate(date: Date, min: Date | null, max: Date | null): Date {
  if (min && date < min) return min;
  if (max && date > max) return max;
  return date;
}

/** First day of the week for a language (0 = Sunday), from Intl.Locale week info when the browser has it. */
export function firstDayOfWeek(lang: string | undefined): number {
  try {
    const loc = new Intl.Locale(lang || navigator.language) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info) return info.firstDay % 7; // Intl uses 1 = Monday ... 7 = Sunday
  } catch {
    /* fall through */
  }
  return 0;
}

/** Order of the numeric date fields in a language, for example ['day', 'month', 'year'] for pt-BR. */
export function dateFieldOrder(lang: string | undefined): Array<'day' | 'month' | 'year'> {
  try {
    const parts = new Intl.DateTimeFormat(lang, { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(day(2026, 10, 25));
    const order = parts.map((p) => p.type).filter((t): t is 'day' | 'month' | 'year' => t === 'day' || t === 'month' || t === 'year');
    if (order.length === 3) return order;
  } catch {
    /* fall through */
  }
  return ['month', 'day', 'year'];
}

/** Numeric date text in a language ("22/12/2026" in pt-BR, "12/22/2026" in en-US). */
export function formatNumericDate(date: Date, lang: string | undefined): string {
  try {
    return new Intl.DateTimeFormat(lang, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  } catch {
    return toISODate(date);
  }
}

/**
 * Reads a typed date: ISO (2026-12-22) or numbers in the language's order with any separator
 * ("22/12/2026", "22.12.26", "22 12 2026"). Two-digit years mean 2000-2099. Null when not a real date.
 */
export function parseTypedDate(text: string, lang: string | undefined): Date | null {
  const t = text.trim();
  const iso = parseISODate(t);
  if (iso) return iso;
  const nums = t.match(/\d+/g);
  if (!nums || nums.length !== 3) return null;
  const order = dateFieldOrder(lang);
  const f: Record<string, number> = {};
  order.forEach((k, i) => (f[k] = Number(nums[i])));
  let y = f.year;
  if (nums[order.indexOf('year')].length <= 2) y += 2000;
  const date = day(y, f.month - 1, f.day);
  return date.getFullYear() === y && date.getMonth() === f.month - 1 && date.getDate() === f.day ? date : null;
}
