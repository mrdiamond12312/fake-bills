/**
 * WinMart / WinMart+ "HÓA ĐƠN BÁN HÀNG" in Arial: centered logo + tagline, address and hotline,
 * Ngày bán / Quầy and HĐ / NVBH pairs, Mặt hàng / Đơn giá / SL / T.Tiền header, name over
 * "barcode  price  qty  total" rows, upper-case TỔNG … totals block, VAT note, Số tham chiếu,
 * same-day invoice note, thanks + hotline/website, barcode, feedback note and QR.
 * Sections are split by dotted printed rules.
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
  PrintImage,
  Spacer,
  Text,
  Wordmark,
} from '@/components/Bills/shared/Print';
import type { TBillTemplate, TBillTemplateProps } from '@/components/Bills/types';
import { PAPER_WIDTH } from '@/const/bill';

/** The printer's dotted rule between sections. */
const Divider: React.FC = () => <CharLine char="." className="my-1" />;

/** Bold "Label:" then the plain value, as the POS prints the header pairs. */
const Pair: React.FC<{ label: string; value: string; flex: number }> = ({ label, value, flex }) => (
  <Flex style={{ flex }} className="min-w-0">
    <Text bold nowrap>{`${label}:`}</Text>
    <Text>{` ${value}`}</Text>
  </Flex>
);

const WinMart: React.FC<TBillTemplateProps> = ({ data, totals, codes, font, t }) => {
  const { store, transaction, display } = data;
  const s = font.size;
  // HĐ doubles as Số tham chiếu and is the OCR bill_id
  const invoiceNo = codes.billId;
  const cols = {
    name: { flex: 4 },
    price: { flex: 2 },
    qty: { flex: 1, align: 'center' as const },
    total: { flex: 2, align: 'right' as const },
  };

  return (
    <Flex vertical>
      <Logo
        store={store}
        fallback={
          <Wordmark text={store.name} size={s * 2.4} letterSpacing={0} sub={store.slogan} />
        }
      />
      <Divider />
      {store.address ? <Text align="center">{store.address}</Text> : null}
      {store.hotline ? <Text align="center">{store.hotline}</Text> : null}

      <Text align="center" size={s * 1.2} bold className="my-2">
        {t('receipt.salesInvoice').toUpperCase()}
      </Text>
      <Flex className="w-full">
        <Pair
          label={t('receipt.saleDate')}
          value={formatDateTime(transaction.dateTime, 'DD/MM/YYYY HH:mm')}
          flex={3}
        />
        <Pair label={t('receipt.counter')} value={transaction.posNo ?? ''} flex={2} />
      </Flex>
      <Flex className="w-full">
        <Pair label={t('receipt.invoiceShort')} value={invoiceNo} flex={3} />
        <Pair label={t('receipt.salesStaff')} value={transaction.cashier ?? ''} flex={2} />
      </Flex>

      <Cells
        className="mt-2"
        cells={[
          { text: t('receipt.goods'), ...cols.name, bold: true },
          { text: t('receipt.unitPrice'), ...cols.price, bold: true },
          { text: t('receipt.qty'), ...cols.qty, bold: true },
          { text: t('receipt.amountShort'), ...cols.total, bold: true },
        ]}
      />
      <Spacer size={s * 0.4} />
      {totals.lines.map((line) => (
        // the POS leaves a small gap between items
        <Flex vertical key={line.index} style={{ marginTop: line.index ? s * 0.45 : 0 }}>
          <Text>{line.title}</Text>
          <Cells
            cells={[
              { text: line.barcode ?? '', ...cols.name },
              { text: formatMoney(line.unitPrice), ...cols.price },
              { text: line.quantity, ...cols.qty },
              { text: formatMoney(line.unitPrice * line.quantity), ...cols.total },
            ]}
          />
          {line.discount ? (
            <KeyValue label={t('receipt.promo')} value={`-${formatMoney(line.discount)}`} />
          ) : null}
        </Flex>
      ))}

      <Divider />
      <KeyValue
        label={t('receipt.invoiceValue').toUpperCase()}
        value={formatMoney(totals.grossAmount)}
        bold
      />
      {totals.totalDiscount ? (
        <KeyValue
          label={t('receipt.totalDiscount').toUpperCase()}
          value={`-${formatMoney(totals.totalDiscount)}`}
          bold
        />
      ) : null}
      <KeyValue
        label={t('receipt.totalPaymentAmount').toUpperCase()}
        value={formatMoney(totals.grandTotal)}
        bold
      />
      <KeyValue
        label={t('receipt.totalCustomerPaid').toUpperCase()}
        value={formatMoney(totals.amountPaid)}
        bold
      />
      <KeyValue
        label={transaction.paymentMethod || t('receipt.cash')}
        value={formatMoney(totals.amountPaid)}
      />
      <KeyValue
        label={t('receipt.totalChange').toUpperCase()}
        value={formatMoney(totals.change)}
        bold
      />
      <Text align="center" className="mt-1">{`(${t('receipt.pricesIncludeVat')})`}</Text>

      <Divider />
      <KeyValue label={t('receipt.referenceNo')} value={invoiceNo} />
      <Divider />
      <Text align="center">{t('receipt.invoiceSameDayBilingual')}</Text>
      <Divider />
      <Text align="center">{t('receipt.thanksAndSeeYou').toUpperCase()}</Text>
      <Text align="center">{`Hotline: ${store.hotline ?? ''} ${t('receipt.website')}: ${
        store.website ?? ''
      }`}</Text>
      {display.showBarcode !== false ? (
        <Flex justify="center" className="mt-2">
          <PrintImage src={codes.barcodeDataUrl} width={Math.round(s * 17)} height={s * 3} />
        </Flex>
      ) : null}
      <Divider />
      <Text align="center">{data.footerNote ?? ''}</Text>
      {display.showQr !== false ? (
        <Flex justify="center" className="mt-1">
          <PrintImage src={codes.qrDataUrl} width={s * 6} />
        </Flex>
      ) : null}
    </Flex>
  );
};

export const winMartTemplate: TBillTemplate = {
  id: 'winmart',
  name: 'WinMart / WinMart+ layout',
  description: 'HÓA ĐƠN BÁN HÀNG, barcode / price / qty / total rows, TỔNG … block, ref no + QR',
  printerStyle: 'Arial / Helvetica',
  component: WinMart,
  fontId: FONT_ID.arimo,
  fontSize: 15,
  paperWidth: PAPER_WIDTH.mm80 - 64,
  catalogAccounts: ['winmart'],
  billId: { source: 'receipt', retailer: 'winmart' },
  /** HĐ: Quầy + YYMM + 5-digit ticket, e.g. 539901 2401 02790 */
  barcodeValue: ({ transaction }, random) =>
    `${(transaction.posNo ?? '').replace(/\D/g, '').padStart(6, '0').slice(-6)}${formatDateTime(
      transaction.dateTime,
      'YYYYMMDDHHmmss',
    ).slice(2, 6)}${random.digits(5)}`,
  fields: [
    'store.slogan',
    'store.address',
    'store.hotline',
    'store.website',
    'transaction.billId',
    'transaction.posNo',
    'transaction.cashier',
    'transaction.paymentMethod',
    'transaction.amountPaid',
    'item.barcode',
    'item.discount',
    'footerNote',
  ],
  defaults: {
    store: {
      name: 'HạnhPhúc+',
      slogan: 'Tươi ngon mỗi ngày',
      address: 'HP 01 Đường Số 1, Phường 1, Quận 1, TP. Hải Phòng Việt Nam',
      hotline: '0240000000-10001',
      website: 'www.example.com',
      /** Default logo image src for this template; empty → text wordmark */
      logoUrl: '',
      showLogo: true,
      logoAlign: 'center',
    },
    transaction: {
      posNo: '100001',
      cashier: '00000001',
      paymentMethod: 'Quét Mã QR',
    },
    footerNote:
      'Quý khách vui lòng đánh giá chất lượng dịch vụ tại website https://example.com/danh-gia hoặc quét mã QR',
  },
};
