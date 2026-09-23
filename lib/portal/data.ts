import type { LookupInput, PortalData } from './types';
export const DEFAULT_INPUT: LookupInput = {
  reference_id: 'ACC-28491',
  zip: '90210',
  dob: '1988-06-14',
};
export const FIXTURES = ['ACC-28491', 'ACC-77102', 'ACC-99318'] as const;
const records: Record<string, Omit<PortalData, 'reference_id'>> = {
  'ACC-28491': {
    status: 'verified',
    account_value: 18450,
    portal_status: 'active',
  },
  'ACC-77102': {
    status: 'verified',
    account_value: 31720,
    portal_status: 'active',
  },
  'ACC-99318': {
    status: 'review_required',
    account_value: 9850,
    portal_status: 'pending',
  },
};
// Synthetic fixtures only. ZIP and DOB exercise validation; they are never identity checks.
export function getFakeRecord(reference: string): PortalData {
  const reference_id = reference.trim().toUpperCase();
  let hash = 2166136261;
  for (const char of reference_id)
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  const review = hash % 5 === 0;
  return {
    reference_id,
    ...(records[reference_id] ?? {
      status: review ? 'review_required' : 'verified',
      account_value: 5000 + (hash % 45001),
      portal_status: review ? 'pending' : 'active',
    }),
  };
}
export const formatMoney = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
export const formatStatus = (value: string) =>
  value === 'review_required'
    ? 'Review required'
    : value.charAt(0).toUpperCase() + value.slice(1);
