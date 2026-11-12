const MONTHS: Record<string, number> = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  sept: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

/**
 * Parse promotion date strings from the API, e.g.
 * - "12-30 June 2026"
 * - "19-21 June 2026"
 * - "10-30 September 2026"
 * - "01 Nov 2024 - 30 Nov 2024"
 * - "30 June 2026"
 * Returns the end date (inclusive), or null if unparseable.
 */
export const parsePromotionEndDate = (raw?: string | null): Date | null => {
  if (!raw || typeof raw !== "string") return null;
  const value = raw.trim();
  if (!value) return null;

  // "12-30 June 2026" / "10-30 September 2026"
  const compactRange = value.match(
    /^(\d{1,2})\s*[-–]\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/
  );
  if (compactRange) {
    const endDay = Number(compactRange[2]);
    const month = MONTHS[compactRange[3].toLowerCase()];
    const year = Number(compactRange[4]);
    if (month === undefined || Number.isNaN(endDay) || Number.isNaN(year)) return null;
    return new Date(year, month, endDay);
  }

  // "01 Nov 2024 - 30 Nov 2024" / "1 November 2024 – 30 November 2024"
  const splitRange = value.split(/\s*[-–]\s*/);
  if (splitRange.length === 2) {
    const end = parseSingleDate(splitRange[1].trim());
    if (end) return end;
  }

  return parseSingleDate(value);
};

const parseSingleDate = (value: string): Date | null => {
  const match = value.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = MONTHS[match[2].toLowerCase()];
  const year = Number(match[3]);
  if (month === undefined || Number.isNaN(day) || Number.isNaN(year)) return null;
  return new Date(year, month, day);
};

export const isPromotionActive = (promo: { date?: string | null }): boolean => {
  const endDate = parsePromotionEndDate(promo?.date);
  // If API gives no usable date, keep it visible rather than hiding unknown items
  if (!endDate) return true;
  return endDate >= startOfToday();
};

export const filterActivePromotions = <T extends { date?: string | null }>(
  promotions: T[] | null | undefined
): T[] => {
  if (!Array.isArray(promotions)) return [];
  return promotions.filter(isPromotionActive);
};
