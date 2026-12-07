import type { TBillData, TBillTotals } from '@/components/Bills/types';

const toNumber = (value: unknown) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const calculateTotals = (data: Pick<TBillData, 'items' | 'tax' | 'transaction'>) => {
  const vatRate = Math.max(0, toNumber(data.tax?.vatRate)) / 100;
  const priceIncludesVat = data.tax?.priceIncludesVat ?? true;

  const lines = (data.items ?? []).map((item, index) => {
    const unitPrice = toNumber(item.unitPrice);
    const quantity = toNumber(item.quantity);
    const discount = toNumber(item.discount);
    return {
      ...item,
      unitPrice,
      quantity,
      discount,
      index,
      lineTotal: Math.round(unitPrice * quantity - discount),
    };
  });

  const totalQuantity = lines.reduce((acc, line) => acc + line.quantity, 0);
  const grossAmount = lines.reduce((acc, line) => acc + line.unitPrice * line.quantity, 0);
  const totalDiscount = lines.reduce((acc, line) => acc + (line.discount ?? 0), 0);
  const netAmount = grossAmount - totalDiscount;

  const preTaxAmount = priceIncludesVat ? Math.round(netAmount / (1 + vatRate)) : netAmount;
  const vatAmount = priceIncludesVat ? netAmount - preTaxAmount : Math.round(netAmount * vatRate);
  const grandTotal = preTaxAmount + vatAmount;

  const paid = toNumber(data.transaction?.amountPaid);
  const amountPaid = paid > 0 ? paid : grandTotal;

  return {
    lines,
    totalQuantity,
    grossAmount,
    totalDiscount,
    preTaxAmount,
    vatAmount,
    grandTotal,
    amountPaid,
    change: Math.max(0, amountPaid - grandTotal),
  } satisfies TBillTotals;
};

/** 1234567 → "1,234,567" (or "1.234.567" with separator '.') */
export const formatMoney = (value: number, separator: ',' | '.' = ',') =>
  Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, separator);

const pad = (value: number) => String(value).padStart(2, '0');

// Print the date/time exactly as written: any Z/offset is ignored, so host and user timezones never shift it.
const WALL_CLOCK = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/;

/** The written wall-clock (or local now) as a Date; read it with the getUTC* methods only. */
export const toWallClock = (iso?: string) => {
  const m = iso?.match(WALL_CLOCK);
  if (m) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = m
      .slice(1)
      .map((v) => Number(v ?? 0));
    const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
    if (!Number.isNaN(date.getTime())) return date;
  }
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
};

export const formatDateTime = (
  iso: string | undefined,
  pattern:
    | 'DD/MM/YYYY HH:mm'
    | 'DD/MM/YYYY HH:mm:ss'
    | 'YYYY-MM-DD HH:mm'
    | 'DD-MM-YYYY HH:mm'
    | 'YYYYMMDDHHmmss',
) => {
  const safe = toWallClock(iso);
  const tokens: Record<string, string> = {
    YYYY: String(safe.getUTCFullYear()),
    MM: pad(safe.getUTCMonth() + 1),
    DD: pad(safe.getUTCDate()),
    HH: pad(safe.getUTCHours()),
    mm: pad(safe.getUTCMinutes()),
    ss: pad(safe.getUTCSeconds()),
  };
  return pattern.replace(/YYYY|MM|DD|HH|mm|ss/g, (token) => tokens[token]);
};

/** Last `length` digits of a field, zero-padded: ("0206-0119", 8) → "02060119". */
export const digitsOf = (value = '', length: number) =>
  value.replace(/\D/g, '').slice(-length).padStart(length, '0');

/** Removes Vietnamese diacritics — many POS printers print unaccented text. */
export const stripDiacritics = (text = '') =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');

/** Paper's horizontal padding (px-[18px] on both sides) */
const PAPER_PADDING_X = 36;
/** Average glyph width / font size for receipt fonts; satori can't measure text in a pure template */
const AVG_CHAR_WIDTH = 0.52;
const ELLIPSIS = '...';

/** Cuts item names to roughly `lines` printed lines (decimals allowed), like POS printers do. */
export const clampItemTitles = (
  totals: TBillTotals,
  { lines, paperWidth, fontSize }: { lines?: number; paperWidth: number; fontSize: number },
): TBillTotals => {
  const maxLines = toNumber(lines);
  if (maxLines <= 0) return totals;

  const charsPerLine = (paperWidth - PAPER_PADDING_X) / (fontSize * AVG_CHAR_WIDTH);
  const maxChars = Math.max(ELLIPSIS.length + 1, Math.floor(maxLines * charsPerLine));
  return {
    ...totals,
    lines: totals.lines.map((line) =>
      line.title.length > maxChars
        ? {
            ...line,
            title: `${line.title.slice(0, maxChars - ELLIPSIS.length).trimEnd()}${ELLIPSIS}`,
          }
        : line,
    ),
  };
};
