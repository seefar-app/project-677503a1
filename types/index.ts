export type Language = 'ar' | 'fr';
export type Role = 'customer' | 'owner';

export interface User {
  id: string;
  phone: string;
  full_name: string;
  role: Role;
  preferred_language: Language;
  center_name?: string;
  created_at: string;
}

export interface Center {
  id: string;
  name_ar: string;
  name_fr: string;
  wilaya: string;
  commune: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  cover_url: string;
  rating: number;
  reviews: number;
  distance_km: number;
  open_until: string;
  cancellation_window_hours: number;
}

export interface Staff {
  id: string;
  center_id: string;
  display_name: string;
}

export type ServiceCategory = 'hair' | 'skin' | 'nails' | 'wax' | 'bridal';

export interface Service {
  id: string;
  center_id: string;
  name_ar: string;
  name_fr: string;
  description_fr: string;
  category: ServiceCategory;
  duration_min: number;
  price_dzd: number;
  deposit_percent: number;
  photo_url: string;
  staff_ids: string[];
}

export type SlotStatus = 'free' | 'held' | 'booked';

export interface Slot {
  id: string;
  date: string; // yyyy-mm-dd
  time: string; // HH:mm
  staff_id: string;
  status: SlotStatus;
  held_until?: number;
}

export type BookingStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled_by_customer'
  | 'cancelled_by_center';

export type PaymentMethod = 'satim_card' | 'cash_at_center';

export interface Booking {
  id: string;
  code: string;
  customer_id: string;
  customer_name: string;
  center_id: string;
  service_id: string;
  staff_id: string;
  date: string;
  time: string;
  status: BookingStatus;
  total_dzd: number;
  deposit_dzd: number;
  payment_method: PaymentMethod;
  created_at: string;
}