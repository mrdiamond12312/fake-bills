/**
 * FineLife-style premium-mart slip in a Segoe-like sans: wordmark, legal name / address / tax
 * code, HÓA ĐƠN BÁN HÀNG with Số HĐ, date and the Mã CQT (the OCR bill_id) in the header, each
 * item as name over "SKU  qty x price  total", then totals, VAT and payment.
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

const FineLife: React.FC<TBillTemplateProps> = ({ data, totals, codes, font, t }) => {
  const { store, transaction, display } = data;
  const s = font.size;

  return (
    <Flex vertical>
      <Logo
        store={store}
        defaultAlign="center"
        fallback={<Wordmark text={store.name} size={s * 1.7} letterSpacing={2} />}
      />
      {store.legalName ? (
        <Text align="center" bold>
          {store.legalName}
        </Text>
      ) : null}
      <Text align="center">{store.address ?? ''}</Text>
      <Text align="center">{`${t('receipt.taxCode')}: ${store.taxCode ?? ''}`}</Text>
      <Text align="center">{`${t('receipt.phoneAbbr')}: ${store.hotline ?? ''}`}</Text>

      <Spacer size={6} />
      <Text align="center" size={s * 1.15} bold>
        {t('receipt.salesInvoice').toUpperCase()}
      </Text>
      <KeyValue label={`${t('receipt.invoiceNo')}:`} value={transaction.invoiceNo ?? ''} />
      <KeyValue
        label={`${t('receipt.date')}:`}
        value={formatDateTime(transaction.dateTime, 'DD/MM/YYYY HH:mm:ss')}
      />
      <KeyValue label={`${t('receipt.counter')}:`} value={transaction.posNo ?? ''} />
      <KeyValue label={`${t('receipt.cashier')}:`} value={transaction.cashier ?? ''} />
      <Text>{`${t('receipt.taxAuthorityCode')}: ${codes.taxAuthorityCode}`}</Text>

      <CharLine />
      {totals.lines.map((line) => (
        <Flex vertical key={line.index} className="mb-0.5">
          <Text>{line.title}</Text>
          <Flex>
            <Text flex={4}>{line.barcode ?? ''}</Text>
            <Text flex={4} align="right">
              {`${line.quantity} x ${formatMoney(line.unitPrice)}`}
            </Text>
            <Text flex={3} align="right">
              {formatMoney(line.lineTotal)}
            </Text>
          </Flex>
          {line.discount ? (
            <KeyValue label={t('receipt.discount')} value={`-${formatMoney(line.discount)}`} />
          ) : null}
        </Flex>
      ))}
      <CharLine />

      <KeyValue label={t('receipt.totalBeforeDiscount')} value={formatMoney(totals.grossAmount)} />
      <KeyValue label={t('receipt.totalDiscount')} value={formatMoney(totals.totalDiscount)} />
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

export const fineLifeTemplate: TBillTemplate = {
  id: 'finelife',
  name: 'FineLife layout',
  description: 'Premium mart slip, Mã CQT in the header, name over SKU / qty x price / total',
  printerStyle: 'Segoe UI-like sans',
  component: FineLife,
  fontId: FONT_ID.openSans,
  fontSize: 15,
  paperWidth: PAPER_WIDTH.mm80,
  catalogAccounts: ['finelife', 'fine life'],
  billId: { source: 'cqt', retailer: 'finelife' },
  fields: [
    'store.legalName',
    'store.address',
    'store.hotline',
    'store.taxCode',
    'transaction.invoiceNo',
    'transaction.posNo',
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
      name: 'PREMIUM MART MẪU',
      legalName: 'CÔNG TY CP BÁN LẺ MẪU',
      address: '1 Đường Mẫu, P. Mẫu, Q.1, HCM',
      hotline: '1800 0000',
      taxCode: '0000000000',
      logoUrl: '',
      showLogo: true,
      logoAlign: 'center',
    },
    transaction: {
      invoiceNo: 'HD000001',
      posNo: '03',
      cashier: 'THU NGAN MAU',
      paymentMethod: 'Tiền mặt',
    },
    footerNote: 'Tra cứu hóa đơn điện tử tại hoadon.example.com',
  },
};
