import type { TBillData } from '@/components/Bills/types';
import { STORE_LOGO_STORAGE_KEY } from '@/const/bill';
import { readLocalStorage, writeLocalStorage } from '@/utils/local-storage';

export type TStoreLogo = Pick<
  TBillData['store'],
  'logoUrl' | 'logoWidth' | 'logoCrop' | 'logoAlign' | 'showLogo'
>;

type TStoreLogoMap = Record<string, TStoreLogo>;

export const readStoreLogos = () => readLocalStorage<TStoreLogoMap>(STORE_LOGO_STORAGE_KEY) ?? {};

/** Remember (or forget, when the URL is cleared) the logo the user set for a template. */
export const saveStoreLogo = (templateId: string, store: TBillData['store']) => {
  const logos = readStoreLogos();
  const { logoUrl, logoWidth, logoCrop, logoAlign, showLogo } = store;
  const next: TStoreLogoMap = { ...logos };
  if (logoUrl) next[templateId] = { logoUrl, logoWidth, logoCrop, logoAlign, showLogo };
  else delete next[templateId];
  if (JSON.stringify(next[templateId]) === JSON.stringify(logos[templateId])) return;
  // throws when uploads fill the quota; the caller decides how loud to be
  writeLocalStorage(STORE_LOGO_STORAGE_KEY, next);
};

/** Put a remembered logo on a bill that has none, e.g. right after a template switch. */
export const withStoreLogo = <T extends Pick<TBillData, 'templateId' | 'store'>>(bill: T): T => {
  const saved = readStoreLogos()[bill.templateId];
  if (!saved || bill.store.logoUrl) return bill;
  return { ...bill, store: { ...bill.store, ...saved } };
};
