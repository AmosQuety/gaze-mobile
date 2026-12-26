export interface Option {
  /** Saved by the API. Changing one later means updating the profiles that already use it. */
  value: string;
  label: string;
}

export const GENDERS: Option[] = [
  { value: 'WOMAN', label: 'Woman' },
  { value: 'MAN', label: 'Man' },
  { value: 'NON_BINARY', label: 'Non-binary' },
];

export const INTERESTED_IN: Option[] = [
  { value: 'WOMEN', label: 'Women' },
  { value: 'MEN', label: 'Men' },
  { value: 'EVERYONE', label: 'Everyone' },
];

export const RELATIONSHIP_GOALS: Option[] = [
  { value: 'LONG_TERM', label: 'A lasting relationship' },
  { value: 'OPEN', label: 'To see where it goes' },
  { value: 'FRIENDSHIP', label: 'Friendship first' },
];

export const DISTANCES_KM: Option[] = [
  { value: '10', label: 'Up to 10 km' },
  { value: '25', label: 'Up to 25 km' },
  { value: '50', label: 'Up to 50 km' },
  { value: '100', label: 'Up to 100 km' },
];

export function labelFor(options: Option[], value: string | null): string | null {
  return options.find((option) => option.value === value)?.label ?? null;
}
