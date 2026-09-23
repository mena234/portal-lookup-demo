import type { LookupInput } from './types';
export function validateLookup(
  body: unknown,
):
  | { input: LookupInput; fields?: never }
  | { input?: never; fields: Partial<Record<keyof LookupInput, string>> } {
  const raw =
    body && typeof body === 'object' && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : {};
  const fields: Partial<Record<keyof LookupInput, string>> = {};
  const reference_id =
    typeof raw.reference_id === 'string'
      ? raw.reference_id.trim().toUpperCase()
      : '';
  const zip = typeof raw.zip === 'string' ? raw.zip.trim() : '';
  const dob = typeof raw.dob === 'string' ? raw.dob : '';
  if (!/^[A-Z0-9][A-Z0-9-]{2,39}$/.test(reference_id))
    fields.reference_id = 'Use 3–40 letters, numbers, or hyphens.';
  if (!/^[A-Za-z0-9][A-Za-z0-9 -]{1,11}$/.test(zip))
    fields.zip = 'Enter a ZIP or postal code of 2–12 characters.';
  const date = new Date(`${dob}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(dob) ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== dob ||
    dob < '1900-01-01' ||
    date.getTime() > Date.now()
  )
    fields.dob = 'Enter a valid date between 1900 and today.';
  return Object.keys(fields).length
    ? { fields }
    : { input: { reference_id, zip, dob } };
}
