/**
 * An Nam Gourmet-style slip in a Courier-like mono, all left-aligned: store / address / Tel /
 * website, dotted English labels (Receipt No..: GSAP-AP##-######## is the OCR bill_id), an
 * Item / Description / Amount header, each item as "SKU+name (unaccented)" / name /
 * "qty unit  price  amount" with "Offer disc (x)" under discounted lines, then Total and the
 * payment method, thanks, policy text, VAT code and the QR bottom-left.
 */
import { Flex } from 'antd';
import React from 'react';

import { FONT_ID } from '@/components/Bills/fonts';
import { formatDateTime, formatMoney, stripDiacritics } from '@/components/Bills/helpers/calc';
import { createReceiptT } from '@/components/Bills/helpers/receipt-text';
import { Cells, CharLine, Logo, PrintImage, Spacer, Text } from '@/components/Bills/shared/Print';
import type { TBillTemplate, TBillTemplateProps } from '@/components/Bills/types';
import { PAPER_WIDTH } from '@/const/bill';

// The store prints English labels whatever the receipt language, and the OCR prompt keys on them.
const en = createReceiptT('en');

/** "Cashier" → "Cashier.....: " — the printer pads labels with dots to one width. */
const dotted = (label: string) => `${label.padEnd(12, '.')}: `;

const AnNamGourmet: React.FC<TBillTemplateProps> = ({ data, totals, codes, font }) => {
  const { store, transaction, display } = data;
  const s = font.size;
  const stamp = formatDateTime(transaction.dateTime, 'YYYYMMDDHHmmss');
  // M/D/YYYY, as the store prints it (the prompt converts it to DD/MM/YYYY)
  const date = `${Number(stamp.slice(4, 6))}/${Number(stamp.slice(6, 8))}/${stamp.slice(0, 4)}`;
  const time = `${stamp.slice(8, 10)}:${stamp.slice(10, 12)}`;
  const amountColumns = [
    { flex: 3 },
    { flex: 3, align: 'right' as const },
    { flex: 3, align: 'right' as const, bold: true },
  ];

  return (
    <Flex vertical>
      <Logo store={store} defaultAlign="left" fallback={<Text bold>{store.name}</Text>} />
      <Text>{store.address ?? ''}</Text>
      <Text>{`${en('receipt.tel')}.:${store.phone ?? ''}`}</Text>
      {store.website ? <Text>{store.website}</Text> : null}

      <Spacer size={8} />
      <Flex>
        <Text nowrap>{dotted(en('receipt.invoiceNo'))}</Text>
        <Text bold>{codes.billId}</Text>
      </Flex>
      <Flex>
        <Text flex={1}>{`${en('receipt.date')}.: ${date}`}</Text>
        <Text flex={1}>{`${en('receipt.time')}.: ${time}`}</Text>
      </Flex>
      <Text>{`${dotted(en('receipt.terminal'))}${transaction.posNo ?? ''}`}</Text>
      <Text>{`${dotted(en('receipt.cashier'))}${transaction.cashier ?? ''}`}</Text>
      {transaction.memberCode ? (
        <Text>{`${dotted(en('receipt.memberNo'))}${transaction.memberCode}`}</Text>
      ) : null}
      {transaction.customerName ? (
        <Text>{`${dotted(en('receipt.customer'))}${transaction.customerName}`}</Text>
      ) : null}
      <Flex>
        <Text width={s * 5}>{en('receipt.productName')}</Text>
        <Text flex={1}>{en('receipt.description')}</Text>
        <Text align="right">{en('receipt.amount')}</Text>
      </Flex>

      <CharLine />
      {totals.lines.map((line) => (
        <Flex vertical key={line.index}>
          {/* the code runs straight into the (unaccented) name, no space */}
          <Text>{`${line.barcode ?? ''}${stripDiacritics(line.title)}`}</Text>
          <Text>{line.title}</Text>
          <Cells
            cells={[
              {
                text: `${line.quantity}  ${line.unit || en('receipt.unitDefault')}`,
                ...amountColumns[0],
              },
              { text: formatMoney(line.unitPrice), ...amountColumns[1] },
              { text: formatMoney(line.unitPrice * line.quantity), ...amountColumns[2] },
            ]}
          />
          {line.discount ? (
            <Cells
              cells={[
                { text: `  ${en('receipt.offerDiscount')}`, flex: 6 },
                { text: `(${formatMoney(line.discount)})`, ...amountColumns[2] },
              ]}
            />
          ) : null}
        </Flex>
      ))}

      <Spacer size={4} />
      <Flex justify="flex-end">
        <Flex vertical style={{ width: '60%' }}>
          <CharLine />
          <Cells
            cells={[
              { text: en('receipt.total'), flex: 1, align: 'right' },
              { text: formatMoney(totals.grandTotal), flex: 1, align: 'right', bold: true },
            ]}
          />
          <Cells
            cells={[
              { text: transaction.paymentMethod || 'CASH', flex: 1, align: 'right' },
              { text: formatMoney(totals.amountPaid), flex: 1, align: 'right', bold: true },
            ]}
          />
          {totals.change ? (
            <Cells
              cells={[
                { text: en('receipt.change'), flex: 1, align: 'right' },
                { text: formatMoney(totals.change), flex: 1, align: 'right', bold: true },
              ]}
            />
          ) : null}
        </Flex>
      </Flex>

      <CharLine />
      <Text>{en('receipt.thanksAtStore', { store: store.name })}</Text>
      <CharLine />
      {data.footerNote ? <Text>{data.footerNote}</Text> : null}
      <Text>{`VAT Code: ${store.taxCode ?? ''}`}</Text>
      {display.showQr !== false ? (
        <Flex className="mt-1">
          <PrintImage src={codes.qrDataUrl} width={s * 7} />
        </Flex>
      ) : null}
    </Flex>
  );
};

export const anNamGourmetTemplate: TBillTemplate = {
  id: 'annam-gourmet',
  name: 'An Nam Gourmet layout',
  description: 'Left-aligned mono slip, dotted English labels, SKU+name / name / qty-price-amount',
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
    'store.address',
    'store.phone',
    'store.website',
    'store.taxCode',
    'transaction.posNo',
    'transaction.billId',
    'transaction.cashier',
    'transaction.memberCode',
    'transaction.customerName',
    'transaction.paymentMethod',
    'transaction.amountPaid',
    'item.barcode',
    'item.unit',
    'item.discount',
    'footerNote',
  ],
  defaults: {
    store: {
      name: 'Gourmet Mau',
      address: '1 Đường Mẫu, P. Mẫu, Q.1, HCM',
      phone: '0280000000',
      website: 'https://shop.example.com',
      taxCode: '0000000000',
      logoUrl: '',
      showLogo: true,
      logoAlign: 'left',
    },
    transaction: {
      posNo: 'AP01',
      cashier: 'Thu Ngan Mau',
      memberCode: 'L000000',
      customerName: 'Khach Mau',
      paymentMethod: 'CREDITCARD',
    },
    footerNote:
      'Please scan the QR code below to request and look up VAT invoice information before 22:30 on the purchase date.\nVui lòng quét mã QR bên dưới để yêu cầu và tra cứu thông tin hoá đơn VAT trước 22:30 trong ngày mua hàng.',
  },
};
