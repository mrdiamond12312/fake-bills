/**
 * The SAMPLE invoice-details page a receipt QR opens (GET /api/invoice). Plain server HTML, no
 * scripts, so a crawler or an AI that only reads the response sees every detail.
 */
import { calculateTotals, formatDateTime, formatMoney } from '@/components/Bills/helpers/calc';
import { generateBillCodes } from '@/components/Bills/helpers/codes';
import type { TDeepPartialBill } from '@/components/Bills/helpers/normalize';
import { normalizeBillData } from '@/components/Bills/helpers/normalize';
import { createReceiptT } from '@/components/Bills/helpers/receipt-text';
import { buildWatermarkDataUrl, resolveWatermark } from '@/components/Bills/shared/Watermark';

/** Every user-typed value goes through this: the page is served from our own domain. */
const escapeHtml = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] as string),
  );

const row = (label: string, value: unknown, bold = false) =>
  `<tr${bold ? ' class="b"' : ''}><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`;

export const buildInvoicePage = (input: TDeepPartialBill) => {
  const bill = normalizeBillData(input);
  const totals = calculateTotals(bill);
  const codes = generateBillCodes(bill);
  const t = createReceiptT(bill.display.language);
  const { store, transaction, tax } = bill;
  const watermark = resolveWatermark(bill.display.watermark);
  const vatNote = tax.priceIncludesVat
    ? t('receipt.vatIncludedAmount', { rate: tax.vatRate, amount: formatMoney(totals.vatAmount) })
    : `VAT ${tax.vatRate}%: ${formatMoney(totals.vatAmount)}`;

  const items = totals.lines
    .map(
      (line) => `<tr>
  <td>${line.index + 1}</td>
  <td>${escapeHtml(line.title)}<div class="muted">${escapeHtml(line.barcode)}</div></td>
  <td class="r">${escapeHtml(line.quantity)}</td>
  <td class="r">${formatMoney(line.unitPrice)}</td>
  <td class="r">${line.discount ? `-${formatMoney(line.discount)}` : ''}</td>
  <td class="r">${formatMoney(line.lineTotal)}</td>
</tr>`,
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="${bill.display.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml(`${watermark.text} · ${t('receipt.invoiceDetails')} ${codes.billId}`)}</title>
<style>
  body { margin: 0; font: 14px/1.5 Arial, Helvetica, sans-serif; color: #1c1c1c; background: #f4f4f2; }
  main { max-width: 720px; margin: 0 auto; padding: 16px; background: #fff
    url("${buildWatermarkDataUrl(watermark, 720)}") repeat-y top; min-height: 100vh; }
  .banner { padding: 8px 12px; border: 2px solid ${watermark.color}; color: ${watermark.color};
    font-weight: bold; text-align: center; }
  h1 { font-size: 20px; margin: 16px 0 4px; } h2 { font-size: 16px; margin: 20px 0 8px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 4px 6px; text-align: left; vertical-align: top; border-bottom: 1px solid #e3e3e0; }
  .info th { width: 40%; font-weight: normal; color: #555; }
  .items th { background: #f0f0ed; } .r { text-align: right; } .b { font-weight: bold; }
  .muted { color: #777; font-size: 12px; }
</style>
</head>
<body>
<main>
  <div class="banner">${escapeHtml(watermark.text)}<br>${escapeHtml(
    t('receipt.samplePageNotice'),
  )}</div>
  <h1>${escapeHtml(t('receipt.invoiceDetails'))}</h1>
  <table class="info">
    ${row(store.name, store.legalName)}
    ${row(store.branch ?? '', store.address)}
    ${row(t('receipt.taxCode'), store.taxCode)}
    ${row('Hotline', store.hotline)}
  </table>
  <h2>${escapeHtml(t('receipt.invoiceNoLong'))}</h2>
  <table class="info">
    ${row(t('receipt.receiptCode'), codes.billId, true)}
    ${row(t('receipt.invoiceNoLong'), transaction.invoiceNo)}
    ${row('POS', transaction.posNo)}
    ${row(t('receipt.saleDate'), formatDateTime(transaction.dateTime, 'DD/MM/YYYY HH:mm:ss'))}
    ${row(t('receipt.cashier'), transaction.cashier)}
  </table>
  <h2>${escapeHtml(t('receipt.goods'))}</h2>
  <table class="items">
    <tr><th>#</th><th>${escapeHtml(t('receipt.productName'))}</th><th class="r">${escapeHtml(
    t('receipt.qty'),
  )}</th><th class="r">${escapeHtml(t('receipt.unitPrice'))}</th><th class="r">${escapeHtml(
    t('receipt.promo'),
  )}</th><th class="r">${escapeHtml(t('receipt.amount'))}</th></tr>
    ${items}
  </table>
  <h2>${escapeHtml(t('receipt.totalPayment'))}</h2>
  <table class="info">
    ${row(t('receipt.totalGoods'), formatMoney(totals.grossAmount))}
    ${row(t('receipt.totalDiscount'), formatMoney(totals.totalDiscount))}
    ${row(t('receipt.totalPayment'), formatMoney(totals.grandTotal), true)}
    ${row('VAT', vatNote)}
    ${row(t('receipt.paymentMethod'), transaction.paymentMethod || t('receipt.cash'))}
    ${row(t('receipt.customerPaid'), formatMoney(totals.amountPaid))}
    ${row(t('receipt.change'), formatMoney(totals.change))}
  </table>
  <p class="muted">${escapeHtml(t('receipt.vatInvoiceUnavailable'))}</p>
</main>
</body>
</html>`;
};
