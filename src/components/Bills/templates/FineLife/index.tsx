/**
 * FineLife-style slip in a condensed mono; the printer drops accents. Centred logo, branch /
 * tax code / address / ĐT-Hotline / website, PHIEU TINH TIEN, "Don hang sieu thi", the Mã CQT
 * (the OCR bill_id), "Quay … Ngay" and "NV … So HD" lines, each item as "SKU  name" over
 * "VAT%  qty  price đ  total đ" with "Gia goc" under discounted lines, totals with the VAT
 * included, the loyalty block, the receipt barcode, and the QR beside the policy text.
 */
import { Flex } from 'antd';
import React from 'react';

import { FONT_ID } from '@/components/Bills/fonts';
import {
  formatDateTime,
  formatMoney,
  stripDiacritics as vn,
} from '@/components/Bills/helpers/calc';
import {
  Cells,
  CharLine,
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

const money = (value: number) => `${formatMoney(value, '.')} d`;

const FineLife: React.FC<TBillTemplateProps> = ({ data, totals, codes, font, t }) => {
  const { store, transaction, display } = data;
  const s = font.size;
  const T = (key: Parameters<typeof t>[0], values?: Record<string, string | number>) =>
    vn(t(key, values));

  return (
    <Flex vertical>
      <Logo
        store={store}
        defaultAlign="center"
        fallback={<Wordmark text={store.name} size={s * 1.8} />}
      />
      {store.branch ? <Text align="center">{vn(store.branch)}</Text> : null}
      <Text align="center">{`${T('receipt.taxCode')}: ${store.taxCode ?? ''}`}</Text>
      <Text align="center">{vn(store.address)}</Text>
      <Text align="center">
        {`DT: ${store.phone ?? ''} ${T('receipt.hotline')}: ${store.hotline ?? ''}`}
      </Text>
      {store.website ? (
        <Text align="center">{`${T('receipt.website')}: ${store.website}`}</Text>
      ) : null}

      <Text align="center" size={s * 1.3} bold className="mt-1">
        {T('receipt.paymentSlip').toUpperCase()}
      </Text>
      <Text align="center">{T('receipt.supermarketOrder')}</Text>
      <Text align="center">{`${T('receipt.taxAuthorityCode')}: ${codes.taxAuthorityCode}`}</Text>
      <KeyValue
        label={`${T('receipt.counter')}: ${transaction.posNo ?? ''}`}
        value={`${T('receipt.date')}: ${formatDateTime(
          transaction.dateTime,
          'DD/MM/YYYY HH:mm:ss',
        )}`}
      />
      <KeyValue
        label={`${T('receipt.staff')}: ${vn(transaction.cashier)}`}
        value={`${T('receipt.invoiceNo')}: ${transaction.invoiceNo ?? ''}`}
      />

      <CharLine />
      {totals.lines.map((line) => (
        <Flex vertical key={line.index}>
          <Text>{`${line.barcode ?? ''}  ${vn(line.title)}`}</Text>
          <Cells
            cells={[
              { text: `VAT${data.tax.vatRate}%`, flex: 2 },
              { text: `${line.quantity}${vn(line.unit)}`, flex: 2 },
              {
                // the paid unit price; the list price goes on the "Gia goc" line below
                text: money(line.quantity ? line.lineTotal / line.quantity : 0),
                flex: 3,
                align: 'right',
              },
              { text: money(line.lineTotal), flex: 3, align: 'right' },
            ]}
          />
          {line.discount ? (
            <Text>{`   ${T('receipt.originalPrice')}: ${money(line.unitPrice)}`}</Text>
          ) : null}
        </Flex>
      ))}
      <RuleLine />

      <KeyValue label={`${T('receipt.totalQuantity')}:`} value={String(totals.lines.length)} />
      <KeyValue label={`${T('receipt.total')}:`} value={money(totals.grandTotal)} bold />
      <Text>{`${T('receipt.paymentMethod')}:`}</Text>
      <KeyValue
        label={`  ${vn(transaction.paymentMethod || t('receipt.cash'))}:`}
        value={money(totals.amountPaid)}
      />
      {totals.change ? (
        <KeyValue label={`  ${T('receipt.change')}:`} value={money(totals.change)} />
      ) : null}
      <KeyValue
        label={`${T('receipt.vatIncludedRate', { rate: data.tax.vatRate })}:`}
        value={money(totals.vatAmount)}
      />

      {transaction.memberCode || transaction.customerName ? (
        <Flex vertical>
          <RuleLine />
          <Text>{`${T('receipt.loyaltyInfo').toUpperCase()}:`}</Text>
          <Text>{`  ${T('receipt.memberCode')}: ${transaction.memberCode ?? ''}`}</Text>
          <Text>{`  ${T('receipt.fullName')}: ${vn(transaction.customerName).toUpperCase()}`}</Text>
        </Flex>
      ) : null}
      <Text align="center">{T('receipt.thanksSeeYou')}</Text>

      {display.showBarcode !== false ? (
        <Flex vertical align="center" className="mt-1">
          <PrintImage src={codes.barcodeDataUrl} width={Math.round(s * 16)} height={s * 2.4} />
          <Text align="center">{codes.barcodeValue}</Text>
        </Flex>
      ) : null}

      <CharLine />
      <Flex gap={8}>
        {display.showQr !== false ? (
          <Flex vertical align="center" gap={4}>
            <PrintImage src={codes.qrDataUrl} width={s * 6} />
            <Text align="center">{`${T('receipt.confirmCode')}:`}</Text>
            <Text align="center" bold>
              {transaction.lookupCode || codes.barcodeValue.slice(-6)}
            </Text>
          </Flex>
        ) : null}
        {data.footerNote ? <Text flex={1}>{vn(data.footerNote)}</Text> : null}
      </Flex>
      <Spacer size={4} />
      <CharLine />
    </Flex>
  );
};

export const fineLifeTemplate: TBillTemplate = {
  id: 'finelife',
  name: 'FineLife layout',
  description: 'Unaccented mono, PHIEU TINH TIEN, Mã CQT header, VAT% rows, barcode, QR + note',
  printerStyle: 'Condensed thermal mono (Epson Font B)',
  component: FineLife,
  fontId: FONT_ID.inconsolataCondensed,
  fontSize: 17,
  paperWidth: PAPER_WIDTH.mm80,
  catalogAccounts: ['finelife', 'fine life'],
  billId: { source: 'cqt', retailer: 'finelife' },
  fields: [
    'store.branch',
    'store.taxCode',
    'store.address',
    'store.phone',
    'store.hotline',
    'store.website',
    'transaction.posNo',
    'transaction.cashier',
    'transaction.invoiceNo',
    'transaction.billId',
    'transaction.paymentMethod',
    'transaction.amountPaid',
    'transaction.memberCode',
    'transaction.customerName',
    'transaction.lookupCode',
    'item.barcode',
    'item.unit',
    'item.discount',
    'footerNote',
  ],
  defaults: {
    store: {
      name: 'mart mau',
      branch: 'Cửa hàng Mẫu Chi nhánh 1',
      taxCode: '0000000000',
      address: '1 Đường Mẫu, P. Mẫu, TP.HCM',
      phone: '028.0000.0000',
      hotline: '0900.000.000',
      website: 'https://example.com/',
      logoUrl: '',
      showLogo: true,
      logoAlign: 'center',
    },
    transaction: {
      posNo: '4',
      cashier: '000000001-Thu Ngân 1',
      invoiceNo: '00001',
      paymentMethod: 'Giao hàng chưa TT',
      memberCode: '0000000000000',
      customerName: 'Khách Mẫu',
    },
    footerNote:
      'Để cập nhật thông tin xuất hóa đơn, quý khách quét mã QR. Hoặc truy cập website: https://hoadon.example.com\nLưu ý: Thực hiện cập nhật thông tin xuất hóa đơn trong vòng 120 phút kể từ lúc kết thúc mua hàng và chỉ áp dụng trong ngày (trước 22:00).',
  },
};
