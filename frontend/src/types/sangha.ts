export type RegionFilter = 'All' | 'West Bengal' | 'Delhi NCR' | 'Uttar Pradesh' | 'Other Regions';

export type CenterBadge = 'Holy Dham' | 'Branch Center';

export interface AratiSlot {
  name: string;
  startIst: string; // HH:mm in 24-hour IST
  endIst: string;   // HH:mm in 24-hour IST
}

export interface Branch {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  badge: CenterBadge;
  isPrimaryCenter: boolean;
  region: Exclude<RegionFilter, 'All'>;
  city: string;
  state: string;
  address: string;
  contactPerson: string;
  phone: string;
  email: string;
  mapsUrl: string;
  mapsEmbedUrl?: string;
  acharyas?: string[];
  history?: string;
  image?: string;
  aratiSchedule?: AratiSlot[];
}

export interface BranchOverride {
  phone?: string | null;
  contactPerson?: string | null;
  festivalNotice?: string | null;
}

export interface LiveStatusResponse {
  serverUtc: string;
  istTimeFormatted: string;
  istMinutesOfDay: number;
  fcraActive: boolean;
  branchOverrides?: Record<string, BranchOverride>;
  festivalBanner: {
    active: boolean;
    title: string;
    subtitle: string;
  } | null;
  wireDetails: {
    bankName: string;
    accountName: string;
    ifsc: string;
    inquiryEmail: string;
  };
}

export type SevaCategory =
  | 'Nitya Seva (Daily Deity Worship)'
  | 'Anna Daan (Prasadam Distribution)'
  | 'Temple Construction & Restoration'
  | 'General Corpus Fund';

export type DonorType = 'INDIAN_INR' | 'INTERNATIONAL_FCRA';

export type DonationGatewayState =
  | 'IDLE'
  | 'CREATING_ORDER'
  | 'GATEWAY_OPEN'
  | 'VERIFYING_WEBHOOK'
  | 'CONFIRMED_80G'
  | 'RECOVERABLE_ERROR';
