'use client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { LookupInput } from '@/lib/portal/types';
export function LookupFields({
  input,
  onChange,
  disabled,
  errors = {},
  prefix = 'lookup',
}: {
  input: LookupInput;
  onChange: (input: LookupInput) => void;
  disabled?: boolean;
  errors?: Partial<Record<keyof LookupInput, string>>;
  prefix?: string;
}) {
  const field = (
    key: keyof LookupInput,
    label: string,
    type: string,
    maxLength: number,
  ) => (
    <div
      className={`field ${key === 'reference_id' ? 'full-field' : ''}`}
      key={key}
    >
      <Label htmlFor={`${prefix}-${key}`}>{label}</Label>
      <Input
        id={`${prefix}-${key}`}
        name={key}
        type={type}
        value={input[key]}
        onChange={(e) => onChange({ ...input, [key]: e.target.value })}
        disabled={disabled}
        required
        maxLength={maxLength}
        autoComplete="off"
        spellCheck={false}
        min={type === 'date' ? '1900-01-01' : undefined}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `${prefix}-${key}-error` : undefined}
        className="field-input"
      />
      {errors[key] && (
        <span className="field-error" id={`${prefix}-${key}-error`}>
          {errors[key]}
        </span>
      )}
    </div>
  );
  return (
    <div className="fields-grid">
      {field('reference_id', 'Reference ID', 'text', 40)}
      {field('zip', 'ZIP / Postal Code', 'text', 12)}
      {field('dob', 'Date of Birth', 'date', 10)}
    </div>
  );
}
