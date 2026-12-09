/**
 * Mena Gourmet Market-style slip in a condensed sans: wordmark, address / tel, HÓA ĐƠN BÁN HÀNG
 * with "Số HĐ: 0248" and the date / time on their own lines, a Mặt hàng / SL / Đơn giá / T.Tiền
 * header, each item as name over "SKU  qty  price  total", then totals and payment.
 * The OCR builds bill_id from Số HĐ + DDMMYYYY + HHmmss, so only the 4-digit Số HĐ is printed.
 */
import { Flex } from 'antd';
import React from 'react';

import { FONT_ID } from '@/components/Bills/fonts';
import { formatDateTime, formatMoney } from '@/components/Bills/helpers/calc';
import {
  Cells,
  KeyValue,
  Logo,
  PrintImage,
  RuleLine,
  Spacer,
  Text,
  Wordmark,
} from '@/components/Bills/shared/Print';
import type { TBillTemplate, TBillTemplateProps } from '@/components/Bills/types';
import { PAPER_WIDTH } from '@/const/bill';

const COLUMNS = [
  { flex: 4 },
  { flex: 1, align: 'center' as const },
  { flex: 3, align: 'right' as const },
  { flex: 3, align: 'right' as const },
];

const Mena: React.FC<TBillTemplateProps> = ({ data, totals, codes, font, t }) => {
  const { store, transaction, display } = data;
  const s = font.size;
  const dateTime = formatDateTime(transaction.dateTime, 'DD/MM/YYYY HH:mm:ss');

  return (
    <Flex vertical>
      <Logo
        store={store}
        defaultAlign="center"
        fallback={<Wordmark text={store.name} size={s * 1.7} letterSpacing={3} />}
      />
      <Text align="center">{store.address ?? ''}</Text>
      <Text align="center">{`${t('receipt.phoneAbbr')}: ${store.hotline ?? ''}`}</Text>

      <Spacer size={6} />
      <Text align="center" size={s * 1.15} bold>
        {t('receipt.salesInvoice').toUpperCase()}
      </Text>
      <KeyValue label={`${t('receipt.invoiceNo')}:`} value={codes.billId.slice(0, 4)} />
      <KeyValue label={`${t('receipt.date')}:`} value={dateTime.slice(0, 10)} />
      <KeyValue label={`${t('receipt.time')}:`} value={dateTime.slice(11)} />
      <KeyValue label={`${t('receipt.cashier')}:`} value={transaction.cashier ?? ''} />

      <RuleLine />
      <Cells
        cells={[
          { text: t('receipt.goods'), ...COLUMNS[0], bold: true },
          { text: t('receipt.qty'), ...COLUMNS[1], bold: true },
          { text: t('receipt.unitPrice'), ...COLUMNS[2], bold: true },
          { text: t('receipt.amount'), ...COLUMNS[3], bold: true },
        ]}
      />
      <RuleLine />
      {totals.lines.map((line) => (
        <Flex vertical key={line.index} className="mb-0.5">
          <Text>{line.title}</Text>
          <Cells
            cells={[
              { text: line.barcode ?? '', ...COLUMNS[0] },
              { text: String(line.quantity), ...COLUMNS[1] },
              { text: formatMoney(line.unitPrice), ...COLUMNS[2] },
              { text: formatMoney(line.lineTotal), ...COLUMNS[3] },
            ]}
          />
          {line.discount ? (
            <KeyValue label={t('receipt.discount')} value={`-${formatMoney(line.discount)}`} />
          ) : null}
        </Flex>
      ))}
      <RuleLine />

      <KeyValue label={t('receipt.totalQuantity')} value={String(totals.totalQuantity)} />
      <KeyValue label={t('receipt.totalPayment')} value={formatMoney(totals.grandTotal)} bold />
      <KeyValue
        label={transaction.paymentMethod || t('receipt.cash')}
        value={formatMoney(totals.amountPaid)}
      />
      <KeyValue label={t('receipt.change')} value={formatMoney(totals.change)} />
      <Text>
        {t('receipt.vatIncludedAmount', {
          rate: data.tax.vatRate,
          amount: formatMoney(totals.vatAmount),
        })}
      </Text>

      <Spacer size={6} />
      {display.showQr !== false ? (
        <Flex justify="center">
          <PrintImage src={codes.qrDataUrl} width={s * 6} />
        </Flex>
      ) : null}
      {data.footerNote ? <Text align="center">{data.footerNote}</Text> : null}
      <Text align="center" className="mt-1">
        {t('receipt.thanksShort')}
      </Text>
    </Flex>
  );
};

export const menaTemplate: TBillTemplate = {
  id: 'mena',
  name: 'Mena Gourmet Market layout',
  description: 'Market slip, name over SKU / SL / price / total, Số HĐ + date + time as bill ID',
  printerStyle: 'Tall condensed sans',
  component: Mena,
  fontId: FONT_ID.robotoCondensed,
  fontSize: 16,
  paperWidth: PAPER_WIDTH.mm80,
  catalogAccounts: ['mena'],
  billId: { source: 'receipt', retailer: 'mena' },
  // bill_id = Số HĐ (4 digits) + DDMMYYYY + HHmmss, exactly what the OCR rebuilds from the print
  barcodeValue: ({ transaction }) => {
    const stamp = formatDateTime(transaction.dateTime, 'YYYYMMDDHHmmss');
    const invoiceNo = (transaction.invoiceNo ?? '').replace(/\D/g, '').padStart(4, '0').slice(-4);
    return `${invoiceNo}${stamp.slice(6, 8)}${stamp.slice(4, 6)}${stamp.slice(0, 4)}${stamp.slice(
      8,
    )}`;
  },
  fields: [
    'store.address',
    'store.hotline',
    'transaction.invoiceNo',
    'transaction.billId',
    'transaction.cashier',
    'transaction.paymentMethod',
    'transaction.amountPaid',
    'item.barcode',
    'item.discount',
    'footerNote',
  ],
  defaults: {
    store: {
      name: 'MARKET MẪU',
      address: '1 Đường Mẫu, P. Mẫu, Q.1, HCM',
      hotline: '1800 0000',
      logoUrl: '',
      showLogo: true,
      logoAlign: 'center',
    },
    transaction: {
      invoiceNo: '0248',
      cashier: 'THU NGAN MAU',
      paymentMethod: 'Tiền mặt',
    },
    footerNote: 'Tra cứu hóa đơn điện tử tại hoadon.example.com',
  },
};
