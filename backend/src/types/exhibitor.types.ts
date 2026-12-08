import { PaymentDestination, RegistrationQuestion } from './event.types';

export interface IExhibitorRegistration {
  full_name: string;
  email: string;
  password: string;
  company_name: string;
  industry_category: string;
  company_phone: string;
  company_website?: string;
  exhibitor_description?: string;
}

export type ExhibitorCallStatus = 'draft' | 'open' | 'closed';
export type ExhibitorPricingMode = 'per_sqm' | 'fixed' | 'free';

export interface IExhibitorPaymentConfig {
  destinations?: PaymentDestination[];
  instructions?: string;
  allowChapa?: boolean;
  allowManual?: boolean;
}

export interface IExhibitorCall {
  id: string;
  event_id: string;
  is_enabled: boolean;
  is_paid?: boolean;
  status: ExhibitorCallStatus;
  description?: string;
  pricing_mode: ExhibitorPricingMode;
  total_space_sqm: number;
  price_per_sqm: number;
  fixed_fee: number;
  sheeba_cut_percent: number;
  max_exhibitors: number;
  specifications?: string;
  custom_questions?: RegistrationQuestion[];
  payment_config?: IExhibitorPaymentConfig;
  application_deadline?: Date | string;
  has_booth_numbers: boolean;
  has_vendor_checkin: boolean;
  created_at: Date;
  updated_at: Date;
  confirmed_vendors_count?: number;
  total_space_allocated?: number;
  event_title?: string;
  event_date?: Date;
  event_location?: string;
  // Dual-key camelCase support
  eventId?: string;
  isEnabled?: boolean;
  isPaid?: boolean;
  pricingMode?: ExhibitorPricingMode;
  totalSpaceSqm?: number;
  pricePerSqm?: number;
  fixedFee?: number;
  sheebaCutPercent?: number;
  maxExhibitors?: number;
  customQuestions?: RegistrationQuestion[];
  paymentConfig?: IExhibitorPaymentConfig;
  applicationDeadline?: Date | string;
  hasBoothNumbers?: boolean;
  hasVendorCheckin?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  confirmedVendorsCount?: number;
  totalSpaceAllocated?: number;
  eventTitle?: string;
  eventDate?: Date;
  eventLocation?: string;
}

export type VendorSource = 'applied' | 'manual' | 'sponsorship';
export type VendorStatus = 'pending' | 'accepted_awaiting_payment' | 'confirmed' | 'rejected' | 'cancelled';
export type VendorPaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface IEventVendor {
  id: string;
  event_id: string;
  exhibitor_call_id?: string;
  user_id?: string;
  source: VendorSource;
  business_name: string;
  category?: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  showcase_description?: string;
  special_requirements?: string;
  pricing_mode?: ExhibitorPricingMode;
  space_sqm: number;
  is_paid?: boolean;
  isPaid?: boolean;
  organizer_price_per_sqm: number;
  sheeba_cut_percent: number;
  total_organizer_amount: number;
  total_cut_amount: number;
  total_final_amount: number;
  question_answers?: Record<string, any>;
  booth_number?: string;
  status: VendorStatus;
  rejection_reason?: string;
  payment_reference?: string;
  payment_status: VendorPaymentStatus;
  paid_at?: Date | string;
  logo_url?: string;
  website_url?: string;
  created_at: Date;
  updated_at: Date;
  event_title?: string;
  event_date?: Date;
  event_location?: string;
  latestReceipt?: any;
}

export interface IExhibitorBoothVisitor {
  id: string;
  vendor_id: string;
  visitor_name: string;
  visitor_email?: string;
  visitor_phone?: string;
  notes?: string;
  created_at: Date | string;
}
