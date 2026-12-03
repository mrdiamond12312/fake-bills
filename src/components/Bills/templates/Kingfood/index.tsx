/**
 * Kingfoodmart slip in Arial: centred wordmark, address / SĐT, HÓA ĐƠN BÁN HÀNG with Số HĐ and a
 * long "Ngày .. tháng .. năm .." line, customer block, Đơn giá / SL / Thành tiền header, each item
 * as name over "price (struck original)  qty  total" closed by a dashed rule, right-aligned totals.
 */
import { Flex } from 'antd';
import React from 'react';

import { FONT_ID } from '@/components/Bills/fonts';
import { formatDateTime, formatMoney } from '@/components/Bills/helpers/calc';
import {
  Cells,
  CharLine,
  Logo,
  PrintImage,
  RuleLine,
  Spacer,
  Text,
  Wordmark,
} from '@/components/Bills/shared/Print';
import type { TBillTemplate, TBillTemplateProps } from '@/components/Bills/types';
import { PAPER_WIDTH } from '@/const/bill';

/** Totals sit in a right-hand block: label right-aligned, value right-aligned. */
const Total: React.FC<{ label: string; value: string; bold?: boolean }> = ({
  label,
  value,
  bold,
}) => (
  <Cells
    cells={[
      { text: `${label}:`, flex: 3, align: 'right', bold },
      { text: value, flex: 2, align: 'right', bold },
    ]}
  />
);

const Kingfood: React.FC<TBillTemplateProps> = ({ data, totals, codes, font, t }) => {
  const { store, transaction, display } = data;
  const s = font.size;
  const stamp = formatDateTime(transaction.dateTime, 'YYYYMMDDHHmmss');
  const goodsTotal = totals.lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const columns = [
    { flex: 3 },
    { flex: 2, align: 'center' as const },
    { flex: 3, align: 'right' as const },
  ];

  return (
    <Flex vertical>
      <Logo
        store={store}
        defaultAlign="center"
        fallback={<Wordmark text={store.name} size={s * 1.6} letterSpacing={2} />}
      />
      <Text align="center">{`${t('receipt.address')}: ${store.address ?? ''}`}</Text>
      <Text align="center">{`${t('receipt.phoneAbbr')}: ${store.hotline ?? ''}`}</Text>

      <Spacer size={6} />
      <Text align="center" size={s * 1.15} bold>
        {t('receipt.salesInvoice').toUpperCase()}
      </Text>
      <Text align="center">{`${t('receipt.invoiceNo')}: ${transaction.invoiceNo ?? ''}`}</Text>
      <Text align="center">
        {t('receipt.dateLongLine', {
          day: stamp.slice(6, 8),
          month: stamp.slice(4, 6),
          year: stamp.slice(0, 4),
          time: `${stamp.slice(8, 10)} : ${stamp.slice(10, 12)}`,
        })}
      </Text>

      <Spacer size={4} />
      <Text>{`${t('receipt.customer')}: ${transaction.customerName ?? ''}`}</Text>
      <Text>{`${t('receipt.phoneAbbr')}: ${transaction.memberCode ?? ''}`}</Text>

      <RuleLine />
      <Cells
        cells={[
          { text: t('receipt.unitPrice'), ...columns[0], bold: true },
          { text: t('receipt.qty'), ...columns[1], bold: true },
          { text: t('receipt.amount'), ...columns[2], bold: true },
        ]}
      />
      <RuleLine />
      {totals.lines.map((line) => (
        <Flex vertical key={line.index}>
          <Text>{line.unit ? `${line.title} - (${line.unit})` : line.title}</Text>
          <Flex>
            {/* discounted lines print the paid unit price, then the original struck through */}
            <Flex flex={3} gap={6}>
              <Text>{formatMoney(line.quantity ? line.lineTotal / line.quantity : 0)}</Text>
              {line.discount ? <Text strike>{formatMoney(line.unitPrice)}</Text> : null}
            </Flex>
            <Text {...columns[1]}>{line.quantity}</Text>
            <Text {...columns[2]}>{formatMoney(line.lineTotal)}</Text>
          </Flex>
          <CharLine className="my-0.5" />
        </Flex>
      ))}

      <Spacer size={6} />
      <Total
        label={t('receipt.totalQtyShort')}
        value={String(Number(totals.totalQuantity.toFixed(3)))}
      />
      <Total label={t('receipt.totalGoods')} value={formatMoney(goodsTotal)} />
      <Total label={t('receipt.invoiceDiscount')} value="0" />
      <Total label={t('receipt.total')} value={formatMoney(totals.grandTotal)} bold />
      <Total
        label={transaction.paymentMethod || t('receipt.cash')}
        value={formatMoney(totals.amountPaid)}
      />
      {totals.change ? (
        <Total label={t('receipt.change')} value={formatMoney(totals.change)} />
      ) : null}

      <Spacer size={6} />
      <Text align="center">{`${t('receipt.taxAuthorityCode')}: ${codes.taxAuthorityCode}`}</Text>
      {display.showQr !== false ? (
        <Flex justify="center" className="mt-1">
          <PrintImage src={codes.qrDataUrl} width={s * 6} />
        </Flex>
      ) : null}
      {data.footerNote ? <Text align="center">{data.footerNote}</Text> : null}
      <Text align="center" className="mt-1">
        {t('receipt.thanks')}
      </Text>
    </Flex>
  );
};

export const kingfoodTemplate: TBillTemplate = {
  id: 'kingfood',
  name: 'Kingfoodmart layout',
  description: 'Mart slip, name over price / qty / total rows with dashed rules, struck old price',
  printerStyle: 'Arial / Helvetica',
  component: Kingfood,
  fontId: FONT_ID.arimo,
  fontSize: 15,
  paperWidth: PAPER_WIDTH.mm58 + 16,
  catalogAccounts: ['kingfood'],
  billId: { source: 'cqt', retailer: 'kingfood' },
  fields: [
    'store.address',
    'store.hotline',
    'transaction.invoiceNo',
    'transaction.billId',
    'transaction.customerName',
    'transaction.memberCode',
    'transaction.paymentMethod',
    'transaction.amountPaid',
    'item.unit',
    'item.discount',
    'footerNote',
  ],
  defaults: {
    store: {
      name: 'HAPPYFOOD',
      address: '1 Đường Mẫu, P. Mẫu, Q.1, HCM',
      hotline: '1800 0000',
      /** Default logo image src for this template; empty → text wordmark */
      logoUrl: '',
      showLogo: true,
      logoAlign: 'center',
    },
    transaction: {
      invoiceNo: 'HD000001',
      customerName: 'KHACH MAU',
      memberCode: '0900000000',
      paymentMethod: 'Tiền mặt',
    },
    footerNote: 'Tra cứu hóa đơn điện tử tại hoadon.example.com',
  },
};
