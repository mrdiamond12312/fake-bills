/**
 * Bill template registry.
 *
 * To add a store: create `templates/<Name>/index.tsx` exporting a `TBillTemplate`,
 * then append it to BILL_TEMPLATES below. The form, preview, projector and API pick it up.
 */
import { aeonTemplate } from '@/components/Bills/templates/Aeon';
import { aeonCitimartTemplate } from '@/components/Bills/templates/AeonCitimart';
import { anNamGourmetTemplate } from '@/components/Bills/templates/AnNamGourmet';
import { bachHoaXanhTemplate } from '@/components/Bills/templates/BachHoaXanh';
import { circleKTemplate } from '@/components/Bills/templates/CircleK';
import { coopmartTemplate } from '@/components/Bills/templates/Coopmart';
import { emartTemplate } from '@/components/Bills/templates/Emart';
import { familyMartTemplate } from '@/components/Bills/templates/FamilyMart';
import { farmersMarketTemplate } from '@/components/Bills/templates/FarmersMarket';
import { fineLifeTemplate } from '@/components/Bills/templates/FineLife';
import { goTopsTemplate } from '@/components/Bills/templates/GoTops';
import { kingfoodTemplate } from '@/components/Bills/templates/Kingfood';
import { lotteMartTemplate } from '@/components/Bills/templates/LotteMart';
import { lotteMartQrTemplate } from '@/components/Bills/templates/LotteMartQr';
import { menaTemplate } from '@/components/Bills/templates/Mena';
import { winMartTemplate } from '@/components/Bills/templates/WinMart';
import { winMart2026Template } from '@/components/Bills/templates/WinMart2026';
import type { TBillTemplate } from '@/components/Bills/types';

export const BILL_TEMPLATES: TBillTemplate[] = [
  circleKTemplate,
  goTopsTemplate,
  aeonTemplate,
  aeonCitimartTemplate,
  coopmartTemplate,
  emartTemplate,
  lotteMartTemplate,
  lotteMartQrTemplate,
  bachHoaXanhTemplate,
  winMartTemplate,
  winMart2026Template,
  familyMartTemplate,
  farmersMarketTemplate,
  kingfoodTemplate,
  anNamGourmetTemplate,
  menaTemplate,
  fineLifeTemplate,
];

export const BILL_TEMPLATE_MAP: Record<string, TBillTemplate> = Object.fromEntries(
  BILL_TEMPLATES.map((template) => [template.id, template]),
);

export const DEFAULT_TEMPLATE_ID = BILL_TEMPLATES[0].id;

/** A user's copy of a template is `<baseId>~<suffix>`: same layout, its own cached info and logo. */
export const baseTemplateId = (templateId = '') => templateId.split('~')[0];

export const getBillTemplate = (templateId?: string) =>
  BILL_TEMPLATE_MAP[baseTemplateId(templateId)] ?? BILL_TEMPLATE_MAP[DEFAULT_TEMPLATE_ID];
