/**
 * Bách Hóa Xanh-style "PHIẾU THANH TOÁN" in Arial: centered name / website / address, Số CT /
 * Ngày CT / Nhân viên pairs, SL / Giá bán / T.Tiền header, upper-case name over "qty  price
 * total" rows (kg items print decimal quantities), Tổng tiền, Thanh toán rounded to 100đ,
 * cash / change, VAT note, barcode between rules, complaint hotline and the policy note.
 */
import { Flex } from 'antd';
import React from 'react';

import { FONT_ID } from '@/components/Bills/fonts';
import { formatDateTime, formatMoney } from '@/components/Bills/helpers/calc';
import {
  Cells,
  Logo,
  PrintImage,
  RuleLine,
  Text,
  Wordmark,
} from '@/components/Bills/shared/Print';
import type { TBillTemplate, TBillTemplateProps } from '@/components/Bills/types';
import { PAPER_WIDTH } from '@/const/bill';

/** Totals sit right of center: empty gutter, label, amount. */
const Row: React.FC<{
  label: string;
  value: string;
  bold?: boolean;
  italic?: boolean;
  size?: number;
}> = ({ label, value, bold, italic, size }) => (
  <Flex className="w-full">
    <Text flex={1}> </Text>
    <Text flex={2} align="right" bold={bold} italic={italic} size={size}>
      {label}
    </Text>
    <Text flex={2} align="right" bold={bold} size={size}>
      {value}
    </Text>
  </Flex>
);

const BachHoaXanh: React.FC<TBillTemplateProps> = ({ data, totals, codes, font, t }) => {
  const { store, transaction, display } = data;
  const s = font.size;
  // cash registers drop the odd dong: 90,028 → 90,000
  const payable = Math.round(totals.grandTotal / 100) * 100;
  const paid = Number(transaction.amountPaid) || payable;
  const change = Math.max(0, paid - payable);
  const label = { width: s * 6 };

  return (
    <Flex vertical>
      <Logo
        store={store}
        fallback={<Wordmark text={store.name.toUpperCase()} size={s * 1.15} letterSpacing={0} />}
      />
      {store.website ? <Text align="center">{store.website}</Text> : null}
      {store.address ? <Text align="center">{store.address}</Text> : null}
      <RuleLine />
      <Text align="center" size={s * 1.25} bold>
        {t('receipt.paymentVoucher').toUpperCase()}
      </Text>

      <Cells cells={[{ text: `${t('receipt.docNo')}:`, ...label }, { text: transaction.invoiceNo ?? '' }]} />
      <Cells
        cells={[
          { text: `${t('receipt.docDate')}:`, ...label },
          { text: formatDateTime(transaction.dateTime, 'DD/MM/YYYY HH:mm') },
        ]}
      />
      <Cells
        cells={[{ text: `${t('receipt.employee')}:`, ...label }, { text: transaction.cashier ?? '' }]}
      />

      <Cells
        className="mt-1"
        cells={[
          { text: t('receipt.qty'), flex: 2, align: 'center', bold: true },
          { text: t('receipt.salePrice'), flex: 2, align: 'right', bold: true },
          { text: t('receipt.amountShort'), flex: 2, align: 'right', bold: true },
        ]}
      />
      {totals.lines.map((line) => (
        <Flex vertical key={line.index}>
          <Text>{line.title.toUpperCase()}</Text>
          <Cells
            cells={[
              { text: `    ${line.quantity}`, flex: 2 },
              { text: formatMoney(line.unitPrice), flex: 2, align: 'right' },
              { text: formatMoney(line.lineTotal), flex: 2, align: 'right' },
            ]}
          />
        </Flex>
      ))}

      <RuleLine />
      <Row label={`${t('receipt.totalAmount')}:`} value={formatMoney(totals.grandTotal)} italic />
      <Row
        label={`${t('receipt.payment')}:`}
        value={formatMoney(payable)}
        bold
        size={s * 1.15}
      />
      {payable !== totals.grandTotal ? (
        <Text align="center" italic>
          {t('receipt.rounded')}
        </Text>
      ) : null}
      <RuleLine />
      <Row label={`${transaction.paymentMethod || t('receipt.cash')}:`} value={formatMoney(paid)} />
      <Row label={`${t('receipt.change')}:`} value={formatMoney(change)} />
      <Text align="center" italic>{`(${t('receipt.pricesIncludeVat')})`}</Text>

      <RuleLine />
      {display.showBarcode !== false ? (
        <Flex justify="center" className="my-1">
          <PrintImage src={codes.barcodeDataUrl} width={Math.round(s * 20)} height={s * 2.4} />
        </Flex>
      ) : null}
      <RuleLine />
      <Text align="center">{`${t('receipt.feedbackHotline')}:${store.hotline ?? ''}`}</Text>
      <Text align="center" className="mt-2">
        {data.footerNote ?? ''}
      </Text>
    </Flex>
  );
};

export const bachHoaXanhTemplate: TBillTemplate = {
  id: 'bach-hoa-xanh',
  name: 'Bách Hóa Xanh layout',
  description: 'Grocery payment slip, Số CT / Ngày CT, SL / Giá bán / T.Tiền rows, rounded total',
  printerStyle: 'Arial / Helvetica',
  component: BachHoaXanh,
  fontId: FONT_ID.arimo,
  fontSize: 15,
  paperWidth: PAPER_WIDTH.mm58 + 16,
  catalogAccounts: ['bach hoa xanh', 'bhx'],
  fields: [
    'store.address',
    'store.website',
    'store.hotline',
    'transaction.invoiceNo',
    'transaction.cashier',
    'transaction.paymentMethod',
    'transaction.amountPaid',
    'footerNote',
  ],
  defaults: {
    store: {
      name: 'HạnhPhúc Xanh',
      website: 'www.example.com',
      address: 'Số 1 Đường số 1, Phường 1, Thành phố Thủ Đức, Thành phố Hồ Chí Minh',
      hotline: '1800 0000',
      /** Default logo image src for this template; empty → text wordmark */
      logoUrl: '',
      showLogo: true,
      logoAlign: 'center',
    },
    transaction: {
      /** Số CT */
      invoiceNo: '26010100000000001',
      cashier: 'Nguyễn Văn A',
      paymentMethod: 'Tiền mặt',
    },
    footerNote:
      'Lưu ý: Cửa hàng chỉ xuất hóa đơn trong ngày, Quý khách vui lòng liên hệ thu ngân để được hỗ trợ. Quý khách có thể in bản sao hóa đơn VAT tại trang web hoadon.example.com.\n\nQuý khách vui lòng xem chi tiết Chính sách đổi-trả hàng được niêm yết tại cửa hàng.\nXin cảm ơn quý khách. Hẹn gặp lại!',
  },
};
