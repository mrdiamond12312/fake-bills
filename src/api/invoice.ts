import type { UmiApiRequest, UmiApiResponse } from '@umijs/max';

import { decodeInvoiceCode } from '@/components/Bills/helpers/invoice-link';
import { buildInvoicePage } from '@/utils/invoice-page';

const MAX_ITEMS = 200;

/** GET /api/invoice?c=<code> → the SAMPLE invoice-details page a receipt QR opens. */
export default async function (req: UmiApiRequest, res: UmiApiResponse) {
  const code = new URL(req.url ?? '', 'http://localhost').searchParams.get('c') ?? '';
  try {
    const bill = decodeInvoiceCode(code);
    if ((bill.items?.length ?? 0) > MAX_ITEMS) throw new Error('Too many items');
    res
      .status(200)
      .header('Content-Type', 'text/html; charset=utf-8')
      .header('X-Robots-Tag', 'noindex, nofollow')
      .header('Cache-Control', 'public, max-age=86400')
      .end(buildInvoicePage(bill));
  } catch {
    res.status(404).header('Content-Type', 'text/plain; charset=utf-8').end('Invoice not found');
  }
}
