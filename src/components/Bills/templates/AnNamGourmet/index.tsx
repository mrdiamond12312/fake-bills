/**
 * An Nam Gourmet-style slip in a Courier-like mono: wordmark, address / tel / tax code,
 * "Receipt No.: GSAP-AP##-########" (the OCR bill_id), US-style M/DD/YYYY h:mm:ss AM date, then
 * each item as SKU line / name line / "unit  qty  price  total", an "Offer disc" line under
 * discounted items, and subtotal / discount / total / paid / change.
 */
import { Flex } from 'antd';
import React from 'react';

import { FONT_ID } from '@/components/Bills/fonts';
import { formatDateTime, formatMoney } from '@/components/Bills/helpers/calc';
import {
  CharLine,
  KeyValue,
  Logo,
  PrintImage,
  Spacer,
  Text,
  Wordmark,
} from '@/components/Bills/shared/Print';
import type { TBillTemplate, TBillTemplateProps } from '@/components/Bills/types';
import { PAPER_WIDTH } from '@/const/bill';

/** "20260520095800" → "5/20/2026 9:58:00 AM" (the receipt prints M/DD/YYYY). */
const usDateTime = (stamp: string) => {
  const hour = Number(stamp.slice(8, 10));
  return `${Number(stamp.slice(4, 6))}/${stamp.slice(6, 8)}/${stamp.slice(0, 4)} ${
    hour % 12 || 12
  }:${stamp.slice(10, 12)}:${stamp.slice(12, 14)} ${hour < 12 ? 'AM' : 'PM'}`;
};

const AnNamGourmet: React.FC<TBillTemplateProps> = ({ data, totals, codes, font, t }) => {
  const { store, transaction, display } = data;
  const s = font.size;
  const stamp = formatDateTime(transaction.dateTime, 'YYYYMMDDHHmmss');

  return (
    <Flex vertical>
      <Logo
        store={store}
        defaultAlign="center"
        fallback={<Wordmark text={store.name} size={s * 1.6} letterSpacing={1} />}
      />
      {store.legalName ? <Text align="center">{store.legalName}</Text> : null}
      <Text align="center">{store.address ?? ''}</Text>
      <Text align="center">{`${t('receipt.tel')}: ${store.phone ?? ''}`}</Text>
      <Text align="center">{`${t('receipt.taxCode')}: ${store.taxCode ?? ''}`}</Text>

      <Spacer size={6} />
      <Text align="center" size={s * 1.15} bold>
        {t('receipt.salesInvoice').toUpperCase()}
      </Text>
      <KeyValue label={`${t('receipt.invoiceNo')}...`} value={codes.billId} />
      <KeyValue label={t('receipt.date')} value={usDateTime(stamp)} />
      <KeyValue label={t('receipt.cashier')} value={transaction.cashier ?? ''} />
      <KeyValue label={t('receipt.terminal')} value={transaction.posNo ?? ''} />

      <CharLine />
      {totals.lines.map((line) => (
        <Flex vertical key={line.index}>
          <Text>{line.barcode ?? ''}</Text>
          <Text>{line.title}</Text>
          <Flex>
            <Text flex={2}>{line.unit || t('receipt.unitDefault')}</Text>
            <Text flex={1} align="right">
              {String(line.quantity)}
            </Text>
            <Text flex={3} align="right">
              {formatMoney(line.unitPrice)}
            </Text>
            <Text flex={3} align="right">
              {formatMoney(line.unitPrice * line.quantity)}
            </Text>
          </Flex>
          {line.discount ? (
            <KeyValue label={t('receipt.offerDiscount')} value={`-${formatMoney(line.discount)}`} />
          ) : null}
        </Flex>
      ))}
      <CharLine />

      <KeyValue label={t('receipt.subtotal')} value={formatMoney(totals.grossAmount)} />
      {totals.totalDiscount ? (
        <KeyValue label={t('receipt.discount')} value={`-${formatMoney(totals.totalDiscount)}`} />
      ) : null}
      <KeyValue label={t('receipt.total')} value={formatMoney(totals.grandTotal)} bold />
      <Text>
        {t('receipt.vatIncludedAmount', {
          rate: data.tax.vatRate,
          amount: formatMoney(totals.vatAmount),
        })}
      </Text>
      <KeyValue
        label={transaction.paymentMethod || t('receipt.cash')}
        value={formatMoney(totals.amountPaid)}
      />
      <KeyValue label={t('receipt.change')} value={formatMoney(totals.change)} />

      <CharLine />
      {display.showQr !== false ? (
        <Flex justify="center" className="mt-1">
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

export const anNamGourmetTemplate: TBillTemplate = {
  id: 'annam-gourmet',
  name: 'An Nam Gourmet layout',
  description: 'Gourmet slip, SKU / name / unit-qty-price-total rows, Receipt No. GSAP-AP',
  printerStyle: 'Courier-style slab mono',
  component: AnNamGourmet,
  fontId: FONT_ID.ibmPlexMono,
  fontSize: 14,
  paperWidth: PAPER_WIDTH.mm80,
  catalogAccounts: ['annam', 'an nam'],
  billId: { source: 'receipt', retailer: 'annamgourmet' },
  // Receipt No. = GSAP-AP<till>-<8 digits>
  barcodeValue: ({ transaction }, random) =>
    `GSAP-AP${(transaction.posNo || '1')
      .replace(/\D/g, '')
      .padStart(2, '0')
      .slice(-2)}-${random.digits(8)}`,
  fields: [
    'store.legalName',
    'store.address',
    'store.phone',
    'store.taxCode',
    'transaction.posNo',
    'transaction.billId',
    'transaction.cashier',
    'transaction.paymentMethod',
    'transaction.amountPaid',
    'item.barcode',
    'item.unit',
    'item.discount',
    'footerNote',
  ],
  defaults: {
    store: {
      name: 'GOURMET MẪU',
      legalName: 'CÔNG TY TNHH THỰC PHẨM MẪU',
      address: '1 Đường Mẫu, P. Mẫu, Q.1, HCM',
      phone: '028 0000 0000',
      taxCode: '0000000000',
      logoUrl: '',
      showLogo: true,
      logoAlign: 'center',
    },
    transaction: {
      posNo: '01',
      cashier: 'THU NGAN MAU',
      paymentMethod: 'Tiền mặt',
    },
    footerNote: 'Hàng mua rồi vui lòng kiểm tra trước khi rời quầy',
  },
};
