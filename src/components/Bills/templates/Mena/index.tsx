/**
 * Mena Gourmet Market-style slip in Times: logo + slogan, Địa chỉ / Mã số thuế / Hotline /
 * Website in a label column, HÓA ĐƠN BÁN HÀNG, "Quầy … date time" and "NV … Số HĐ: 0007" lines,
 * a Mặt hàng / Đơn giá / SL / VAT% / T.Tiền table with each item as name over
 * "SKU  price  qty  vat  total" and a KM line under discounts, bold totals, customer block,
 * thanks and policy text. No QR. The OCR builds bill_id from Số HĐ + DDMMYYYY + HHmmss.
 */
import { Flex } from 'antd';
import React from 'react';

import { FONT_ID } from '@/components/Bills/fonts';
import { formatDateTime, formatMoney } from '@/components/Bills/helpers/calc';
import {
  Cells,
  CharLine,
  KeyValue,
  Logo,
  RuleLine,
  Spacer,
  Text,
  Wordmark,
} from '@/components/Bills/shared/Print';
import type { TBillTemplate, TBillTemplateProps } from '@/components/Bills/types';
import { PAPER_WIDTH } from '@/const/bill';

const COLUMNS = [
  { flex: 4 },
  { flex: 2, align: 'right' as const },
  { flex: 1.4, align: 'right' as const },
  { flex: 1.2, align: 'right' as const },
  { flex: 2.4, align: 'right' as const },
];

/** "Địa chỉ:   value" with the values lined up in a second column. */
const InfoRow: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <Cells
    cells={[
      { text: `${label}:`, flex: 1 },
      { text: value ?? '', flex: 3 },
    ]}
  />
);

const Mena: React.FC<TBillTemplateProps> = ({ data, totals, codes, font, t }) => {
  const { store, transaction } = data;
  const s = font.size;
  const dateTime = formatDateTime(transaction.dateTime, 'DD/MM/YYYY HH:mm:ss');
  const vatRate = String(data.tax.vatRate);

  return (
    <Flex vertical>
      <Logo
        store={store}
        defaultAlign="center"
        fallback={<Wordmark text={store.name} size={s * 1.6} letterSpacing={2} />}
      />
      {store.slogan ? (
        <Text align="center" italic>
          {store.slogan}
        </Text>
      ) : null}
      <Spacer size={4} />
      <InfoRow label={t('receipt.address')} value={store.address} />
      <InfoRow label={t('receipt.taxCode')} value={store.taxCode} />
      <InfoRow label={t('receipt.hotline')} value={store.hotline} />
      <InfoRow label={t('receipt.website')} value={store.website} />

      <Spacer size={4} />
      <Text align="center" size={s * 1.15} bold>
        {t('receipt.salesInvoice').toUpperCase()}
      </Text>
      <KeyValue label={`${t('receipt.counter')}: ${transaction.posNo ?? ''}`} value={dateTime} />
      <KeyValue
        label={`${t('receipt.staff')}: ${transaction.cashier ?? ''}`}
        value={`${t('receipt.invoiceNo')}: ${codes.billId.slice(0, 4)}`}
      />

      <CharLine />
      <Cells
        cells={[
          { text: t('receipt.goods'), ...COLUMNS[0], bold: true },
          { text: t('receipt.unitPrice'), ...COLUMNS[1], bold: true },
          { text: t('receipt.qty'), ...COLUMNS[2], bold: true },
          { text: 'VAT%', ...COLUMNS[3], bold: true },
          { text: t('receipt.amountShort'), ...COLUMNS[4], bold: true },
        ]}
      />
      <CharLine />
      {totals.lines.map((line) => (
        <Flex vertical key={line.index}>
          <Text>{line.title}</Text>
          <Cells
            cells={[
              { text: line.barcode ?? '', ...COLUMNS[0] },
              { text: formatMoney(line.unitPrice), ...COLUMNS[1] },
              { text: line.quantity.toFixed(2), ...COLUMNS[2] },
              { text: vatRate, ...COLUMNS[3] },
              { text: formatMoney(line.unitPrice * line.quantity), ...COLUMNS[4] },
            ]}
          />
          {line.discount ? (
            <KeyValue label={t('receipt.promo')} value={`-${formatMoney(line.discount)}`} bold />
          ) : null}
        </Flex>
      ))}
      <RuleLine thick />

      <KeyValue
        label={`${t('receipt.invoiceValue')}:`}
        value={formatMoney(totals.grandTotal)}
        bold
      />
      <KeyValue
        label={`${t('receipt.totalBeforeTax')}:`}
        value={formatMoney(totals.preTaxAmount)}
        bold
      />
      <KeyValue label={`${t('receipt.totalTax')}:`} value={formatMoney(totals.vatAmount)} bold />
      <KeyValue
        label={`${t('receipt.totalDiscount')}:`}
        value={formatMoney(totals.totalDiscount)}
        bold
      />
      <KeyValue
        label={transaction.paymentMethod || t('receipt.cash')}
        value={formatMoney(totals.amountPaid)}
      />
      <KeyValue
        label={`${t('receipt.changeShort')}:`}
        value={totals.change ? formatMoney(totals.change) : ''}
        bold
      />

      <CharLine />
      <Text align="center" bold>
        {t('receipt.honoredToServe').toUpperCase()}
      </Text>
      {transaction.customerName ? (
        <Flex vertical className="mt-1">
          <Text bold>{t('receipt.customerInfo')}</Text>
          <Text bold>{`${t('receipt.customer')}:  ${transaction.customerName}`}</Text>
        </Flex>
      ) : null}
      <CharLine />
      <Text align="center" bold>
        {t('receipt.thanksSeeYou').toUpperCase()}
      </Text>
      <Spacer size={6} />
      <Text align="center">{t('receipt.invoiceSameDay').toUpperCase()}</Text>
      {data.footerNote ? <Text align="center">{data.footerNote}</Text> : null}
    </Flex>
  );
};

export const menaTemplate: TBillTemplate = {
  id: 'mena',
  name: 'Mena Gourmet Market layout',
  description: 'Times slip, Quầy / NV / Số HĐ header, SKU-price-SL-VAT-total rows, no QR',
  printerStyle: 'Times New Roman',
  component: Mena,
  fontId: FONT_ID.tinos,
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
    'store.slogan',
    'store.address',
    'store.taxCode',
    'store.hotline',
    'store.website',
    'transaction.posNo',
    'transaction.cashier',
    'transaction.invoiceNo',
    'transaction.billId',
    'transaction.customerName',
    'transaction.paymentMethod',
    'transaction.amountPaid',
    'item.barcode',
    'item.discount',
    'footerNote',
  ],
  defaults: {
    store: {
      name: 'MARKET MẪU',
      slogan: 'Your Sample Market',
      address: '1 Đường Mẫu, P. Mẫu, Q.1, HCM',
      taxCode: '0000000000',
      hotline: '0900 000 000',
      website: 'www.example.com',
      logoUrl: '',
      showLogo: true,
      logoAlign: 'center',
    },
    transaction: {
      posNo: 'MGM000001',
      cashier: 'Nhân Viên Mẫu',
      invoiceNo: '0007',
      customerName: 'KHÁCH MẪU',
      paymentMethod: 'ZaloPay',
    },
    footerNote:
      'Vui lòng giữ lại hóa đơn để đổi trả hàng theo chính sách của siêu thị\nMọi chi tiết quy định được niêm yết tại quầy dịch vụ khách hàng',
  },
};
