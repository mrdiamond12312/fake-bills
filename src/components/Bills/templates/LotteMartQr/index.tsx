/**
 * Lotte Mart "phiếu QR": the short slip printed instead of the full receipt. Logo, company, manager,
 * "date time  POS:", item-line / quantity counts, total, a big QR (opens the details + VAT invoice
 * form), receipt barcode + digits, the "QR slip replaces the receipt" note with the hotline.
 */
import { Flex } from 'antd';
import React from 'react';

import {
  formatDateTime,
  formatMoney,
  stripDiacritics as vn,
} from '@/components/Bills/helpers/calc';
import {
  CharLine,
  KeyValue,
  Logo,
  PrintImage,
  Text,
  Wordmark,
} from '@/components/Bills/shared/Print';
import { lotteMartTemplate } from '@/components/Bills/templates/LotteMart';
import type { TBillTemplate, TBillTemplateProps } from '@/components/Bills/types';

const LotteMartQr: React.FC<TBillTemplateProps> = ({ data, totals, codes, font, t }) => {
  const { store, transaction, display } = data;
  const s = font.size;
  // this printer drops accents
  const T = (key: Parameters<typeof t>[0]) => vn(t(key));
  const stamp = formatDateTime(transaction.dateTime, 'YYYYMMDDHHmmss');
  const printed = `${stamp.slice(0, 4)}/${stamp.slice(4, 6)}/${stamp.slice(6, 8)} ${stamp.slice(
    8,
    10,
  )}:${stamp.slice(10, 12)}:${stamp.slice(12, 14)}`;

  return (
    <Flex vertical>
      <Logo
        store={store}
        fallback={<Wordmark text={store.name} size={s * 2.2} letterSpacing={1} />}
      />
      <Text>{vn(store.legalName)}</Text>
      <Text>{`MANAGER ${vn(transaction.cashier)}`}</Text>
      <KeyValue label={printed} value={`POS:${transaction.posNo ?? ''}`} />
      <CharLine char="=" />
      <KeyValue
        label={`${T('receipt.itemLines').toLowerCase()} : ${totals.lines.length}`}
        value={`${T('receipt.soldQty').toLowerCase()} : ${Number(totals.totalQuantity.toFixed(3))}`}
      />
      <KeyValue label={T('receipt.totalAmount')} value={formatMoney(totals.grandTotal)} />
      {display.showQr !== false ? (
        <Flex justify="center" className="mt-2">
          <PrintImage src={codes.qrDataUrl} width={s * 7} />
        </Flex>
      ) : null}
      {display.showBarcode !== false ? (
        <Flex vertical align="center" className="mt-2">
          <PrintImage src={codes.barcodeDataUrl} width={Math.round(s * 18)} height={s * 2} />
          <Text align="center">{codes.barcodeValue}</Text>
        </Flex>
      ) : null}
      <Text>{`${vn(data.footerNote).toUpperCase()} HOTLINE: ${store.hotline ?? ''}`}</Text>
    </Flex>
  );
};

export const lotteMartQrTemplate: TBillTemplate = {
  ...lotteMartTemplate,
  id: 'lotte-mart-qr',
  name: 'Lotte Mart QR slip layout',
  description: 'Short slip instead of the receipt: counts, total, big QR, receipt barcode, note',
  component: LotteMartQr,
  fields: [
    'store.legalName',
    'store.hotline',
    'transaction.invoiceNo',
    'transaction.billId',
    'transaction.posNo',
    'transaction.cashier',
    'footerNote',
  ],
  defaults: {
    ...lotteMartTemplate.defaults,
    store: {
      ...lotteMartTemplate.defaults.store,
      legalName: 'Cong ty CP Sao Mai Mart',
    },
    transaction: {
      ...lotteMartTemplate.defaults.transaction,
      cashier: 'Ms.Mai',
    },
    footerNote:
      'Phiếu QR có giá trị thay thế phiếu TT. Quét QR để xem chi tiết và xuất HĐ VAT (trước 23h cùng ngày)',
  },
};
