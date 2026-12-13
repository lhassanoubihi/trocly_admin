/**
 * Shared domain types, reference catalogs, and navigation constants for the Trocly Admin panel.
 */

export type TabKey =
  | 'overview'
  | 'pending'
  | 'listings'
  | 'users'
  | 'reports'
  | 'exchanges'
  | 'ai_cycles'
  | 'analytics'
  | 'audit'
  | 'health';

export const VALID_TABS: readonly TabKey[] = [
  'overview',
  'pending',
  'listings',
  'users',
  'reports',
  'exchanges',
  'ai_cycles',
  'analytics',
  'audit',
  'health',
];

export interface MoroccanCity {
  id: number;
  name: string;
  ar: string;
}

export const MOROCCAN_CITIES: readonly MoroccanCity[] = [
  { id: 1, name: 'Meknès', ar: 'مكناس' },
  { id: 2, name: 'Fès', ar: 'فاس' },
  { id: 3, name: 'Rabat', ar: 'الرباط' },
  { id: 4, name: 'Casablanca', ar: 'الدار البيضاء' },
  { id: 5, name: 'Marrakech', ar: 'مراكش' },
  { id: 6, name: 'Tanger', ar: 'طنجة' },
  { id: 7, name: 'Agadir', ar: 'أكادير' },
  { id: 8, name: 'Oujda', ar: 'وجدة' },
  { id: 9, name: 'Kénitra', ar: 'القنيطرة' },
  { id: 10, name: 'Tétouan', ar: 'تطوان' },
];

export const CAT_AR: Record<string, string> = {
  Vêtements: 'ملابس',
  Électronique: 'إلكترونيات',
  Maison: 'منزل',
  Sport: 'رياضة',
  Livres: 'كتب',
  Bricolage: 'أدوات',
  Autre: 'أخرى',
};

export const CITY_AR: Record<string, string> = Object.fromEntries(
  MOROCCAN_CITIES.map((c) => [c.name, c.ar]),
);

export interface AdminProfile {
  email?: string;
  name?: string;
  role?: string;
}

export interface UserFormState {
  displayName: string;
  email: string;
  whatsappNumber: string;
  password: string;
  cityId: number;
  role: string;
  isActive: boolean;
  whatsappVerified: boolean;
}
