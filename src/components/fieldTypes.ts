import type { FieldType } from '../types';

export const FIELD_TYPES: { value: FieldType; label: string; icon: string }[] = [
  { value: 'text', label: 'Text', icon: 'bi-fonts' },
  { value: 'number', label: 'Number', icon: 'bi-hash' },
  { value: 'select', label: 'Single select', icon: 'bi-record-circle' },
  { value: 'date', label: 'Date', icon: 'bi-calendar3' },
  { value: 'checkbox', label: 'Checkbox', icon: 'bi-check2-square' },
];

export const typeIcon = (type: FieldType) => FIELD_TYPES.find((t) => t.value === type)?.icon ?? 'bi-fonts';
