export type Locale = 'fa' | 'en';

export function isValidLocale(value: string): value is Locale {
  return value === 'fa' || value === 'en';
}

export type QualityRating = 'great' | 'good' | 'average' | 'poor';
