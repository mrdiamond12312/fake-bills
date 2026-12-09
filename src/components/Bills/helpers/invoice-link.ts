/**
 * The QR on some receipts opens an invoice-details page. We serve a SAMPLE version of it at
 * /api/invoice, with the bill packed into the link (no storage): compact JSON → deflate → base64url.
 */
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import { omit, pickBy } from 'lodash';

import type { TDeepPartialBill } from '@/components/Bills/helpers/normalize';
import { getBillTemplate } from '@/components/Bills/registry';
import type { TBillData } from '@/components/Bills/types';

export const INVOICE_PAGE_PATH = '/api/invoice';

/** Longest `c` the page accepts; also caps what inflate can produce. */
export const MAX_INVOICE_CODE_LENGTH = 6000;

type TPackedItem = [
  title: string,
  barcode: string,
  unitPrice: number,
  quantity: number,
  discount: number,
];

const toBase64Url = (bytes: Uint8Array) => {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (text: string) =>
  Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0));

/** Drop empty values and template defaults (the page re-applies them) to keep the QR small. */
const compact = <T extends object>(value: T, defaults: Partial<T> = {}) =>
  pickBy(
    value,
    (entry, key) =>
      entry !== '' && entry !== undefined && entry !== null && entry !== defaults[key as keyof T],
  );

/** What the page needs; logos and display options are left out (the page draws neither). */
export const encodeInvoiceCode = (bill: TBillData) => {
  // called at render time, so the registry ⇄ template import cycle is already resolved
  const { defaults } = getBillTemplate(bill.templateId);
  const store = omit(bill.store, ['logoUrl', 'logoWidth', 'logoCrop', 'logoAlign', 'showLogo']);
  const packed = {
    t: bill.templateId,
    s: compact(store, defaults.store),
    x: compact(bill.transaction, defaults.transaction),
    i: bill.items.map(
      (item): TPackedItem => [
        item.title,
        item.barcode ?? '',
        item.unitPrice,
        item.quantity,
        item.discount ?? 0,
      ],
    ),
    v: bill.tax,
    l: bill.display.language,
    d: bill.display.seed,
  };
  return toBase64Url(deflateSync(strToU8(JSON.stringify(packed)), { level: 9 }));
};

/** Throws on anything that isn't a code we made. */
export const decodeInvoiceCode = (code: string): TDeepPartialBill => {
  if (!code || code.length > MAX_INVOICE_CODE_LENGTH) throw new Error('Invalid invoice code');
  const packed = JSON.parse(strFromU8(inflateSync(fromBase64Url(code))));
  if (!Array.isArray(packed?.i)) throw new Error('Invalid invoice code');
  return {
    templateId: String(packed.t ?? ''),
    store: packed.s,
    transaction: packed.x,
    items: (packed.i as TPackedItem[]).map(([title, barcode, unitPrice, quantity, discount]) => ({
      title: String(title ?? ''),
      barcode: String(barcode ?? ''),
      unitPrice: Number(unitPrice),
      quantity: Number(quantity),
      discount: Number(discount),
    })),
    tax: packed.v,
    display: { language: packed.l === 'en' ? 'en' : 'vi', seed: String(packed.d ?? '') },
  };
};

/**
 * Where the page is served. The browser preview uses its own origin; the server uses SITE_ORIGIN,
 * else the Vercel production domain, else the local dev server.
 * shortcut: a server render reached through a preview deployment still links to production; set
 * SITE_ORIGIN per environment if that matters.
 */
const siteOrigin = () => {
  if (typeof window !== 'undefined') return window.location.origin;
  if (process.env.SITE_ORIGIN) return process.env.SITE_ORIGIN;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return `http://localhost:${process.env.PORT || 8000}`;
};

export const invoicePageUrl = (bill: TBillData) =>
  `${siteOrigin()}${INVOICE_PAGE_PATH}?c=${encodeInvoiceCode(bill)}`;
