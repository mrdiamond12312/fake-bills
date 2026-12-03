export const DEFAULT_VAT_RATE = 10;

export const VAT_RATE_OPTIONS = [0, 5, 8, 10];

export const PAPER_WIDTH = {
  mm58: 384,
  mm80: 576,
} as const;

/**
 * Watermark is part of every render (preview, projector, PNG, API).
 * These bounds keep it tunable for OCR runs without letting it disappear.
 */
export const WATERMARK_LIMITS = {
  opacity: { min: 0.08, max: 0.6, default: 0.14 },
  size: { min: 12, max: 64, default: 22 },
  angle: { min: -90, max: 90, default: -30 },
  spacing: { min: 0.6, max: 2, default: 1 },
  requiredMark: 'SAMPLE',
  defaultText: 'MẪU · KHÔNG CÓ GIÁ TRỊ THANH TOÁN',
} as const;

export const BILL_RENDER_API = '/api/bills/render';

/** templateId → invoice-number mask the user typed (see fillIdMask). */
export const INVOICE_MASK_STORAGE_KEY = 'receipt-lab.invoice-masks';

export const BILL_DRAFT_STORAGE_KEY = 'receipt-lab.bill-draft';

/** The API page's request-body editor */
export const API_BODY_STORAGE_KEY = 'receipt-lab.api-body';

/** Last language picked in the API docs client examples */
export const API_CLIENT_LANGUAGE_STORAGE_KEY = 'receipt-lab.api-client-language';

/** templateId → logo the user set for that store, restored when they pick it again. */
export const STORE_LOGO_STORAGE_KEY = 'receipt-lab.store-logos';

/** The user's copies of templates (id `<baseId>~<suffix>`) with the store info they keep. */
export const TEMPLATE_COPY_STORAGE_KEY = 'receipt-lab.template-copies';
