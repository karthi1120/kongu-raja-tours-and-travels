import type { WebsiteSettings } from '../types/travel';

/**
 * Verified business facts provided directly in the specification.
 * Do not invent real phone numbers, prices, reviews, or achievements here.
 */
export const VERIFIED_COMPANY_FACTS = {
  companyName: 'KONGU RAJA TOURS AND TRAVELS',
  cityState: 'Perundurai, Tamil Nadu',
  fleet: {
    manufacturer: 'Ashok Leyland' as const,
    busType: 'Tourist Coach' as const,
    seatingCapacity: 54 as const,
    climateOptions: ['AC', 'Non-AC'] as const,
  },
  destinationsCovered: [
    'Ooty',
    'Kodaikanal',
    'Valparai',
    'Munnar',
    'Mysore',
    'Rameswaram',
  ] as const,
};

/**
 * Placeholder contact settings separated clearly from verified business facts.
 * The business owner can update these directly from Admin Dashboard -> Website Settings.
 */
export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  companyName: VERIFIED_COMPANY_FACTS.companyName,
  location: VERIFIED_COMPANY_FACTS.cityState,
  logoText: 'KR',
  logoImageUrl: '',
  phone: '+91 00000 00000 (Placeholder)',
  whatsappNumber: '919791292645',
  whatsappDisplay: '+91 97912 92645',
  email: 'enquiries@konguraja-placeholder.example',
  address: 'Perundurai, Erode District, Tamil Nadu (Placeholder — Update in Admin Settings)',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
  youtubeUrl: 'https://youtube.com',
  isPlaceholderContact: true,
};
