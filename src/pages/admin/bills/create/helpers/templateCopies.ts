import { omit } from 'lodash';

import { baseTemplateId } from '@/components/Bills/registry';
import type { TBillData } from '@/components/Bills/types';
import { STORE_LOGO_STORAGE_KEY, TEMPLATE_COPY_STORAGE_KEY } from '@/const/bill';
import { readStoreLogos } from '@/pages/admin/bills/create/helpers/storeLogos';
import { readLocalStorage, writeLocalStorage } from '@/utils/local-storage';

/** A user's copy of a template; the logo is cached separately (storeLogos) under the same id. */
export type TTemplateCopy = {
  id: string;
  name: string;
  info: Pick<TBillData, 'store' | 'transaction' | 'footerNote'>;
};

export const isTemplateCopy = (templateId = '') => templateId !== baseTemplateId(templateId);

export const readTemplateCopies = () =>
  readLocalStorage<TTemplateCopy[]>(TEMPLATE_COPY_STORAGE_KEY) ?? [];

/** Store info without the logo (it can be a big data URL) and without the per-bill fields. */
const copyInfo = (bill: TBillData): TTemplateCopy['info'] => ({
  store: omit(bill.store, ['logoUrl', 'logoWidth', 'logoCrop', 'logoAlign', 'showLogo']),
  transaction: omit(bill.transaction, ['dateTime', 'billId']),
  footerNote: bill.footerNote,
});

export const createTemplateCopy = (bill: TBillData, name: string): TTemplateCopy[] => {
  const id = `${baseTemplateId(bill.templateId)}~${Date.now().toString(36)}`;
  const copies = [...readTemplateCopies(), { id, name, info: copyInfo(bill) }];
  writeLocalStorage(TEMPLATE_COPY_STORAGE_KEY, copies);
  return copies;
};

/** Keep the active copy's info in step with the form. */
export const saveTemplateCopyInfo = (bill: TBillData) => {
  const copies = readTemplateCopies();
  const copy = copies.find((item) => item.id === bill.templateId);
  if (!copy) return;
  const info = copyInfo(bill);
  if (JSON.stringify(info) === JSON.stringify(copy.info)) return;
  copy.info = info;
  writeLocalStorage(TEMPLATE_COPY_STORAGE_KEY, copies);
};

export const deleteTemplateCopy = (id: string): TTemplateCopy[] => {
  const copies = readTemplateCopies().filter((item) => item.id !== id);
  writeLocalStorage(TEMPLATE_COPY_STORAGE_KEY, copies);
  writeLocalStorage(STORE_LOGO_STORAGE_KEY, omit(readStoreLogos(), id));
  return copies;
};

/** A copy's saved info on top of a freshly switched bill. */
export const withTemplateCopyInfo = (bill: TBillData): TBillData => {
  const copy = readTemplateCopies().find((item) => item.id === bill.templateId);
  if (!copy) return bill;
  return {
    ...bill,
    store: { ...bill.store, ...copy.info.store },
    transaction: { ...bill.transaction, ...copy.info.transaction },
    footerNote: copy.info.footerNote,
  };
};
