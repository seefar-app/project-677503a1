import { create } from 'zustand';
import * as Crypto from 'expo-crypto';
import { Booking, BookingStatus, PaymentMethod, Service, Slot } from '@/types';
import { SERVICES } from '@/constants/data';

export const HOLD_MS = 10 * 60 * 1000;

export const SLOT_TIMES = [
  '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00',
];

export const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Friday (5) and Saturday (6) are the Algerian weekend
export const isWeekend = (d: Date) => d.getDay() === 5 || d.getDay() === 6;

export const buildDays = (count = 14): Date[] => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  // Sunday-first week: begin on today
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
};

// Deterministic mock availability so data stays stable between renders
const seeded = (seed: string) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h;
};

const makeSlots = (staffIds: string[]): Slot[] => {
  const out: Slot[] = [];
  buildDays().forEach((d) => {
    const key = toKey(d);
    staffIds.forEach((sid) => {
      SLOT_TIMES.forEach((time) => {
        const taken = seeded(`${key}${sid}${time}`) % 100 < 34;
        out.push({
          id: `${key}_${sid}_${time}`,
          date: key,
          time,
          staff_id: sid,
          status: isWeekend(d) ? 'booked' : taken ? 'booked' : 'free',
        });
      });
    });
  });
  return out;
};

const ALL_STAFF = ['s1', 's2', 's3', 's4', 's5'];

interface DraftBooking {
  service_id: string;
  center_id: string;
  staff_id: string;
  date: string;
  time: string;
  slot_id: string;
  held_until: number;
}

interface BookingState {
  slots: Slot[];
  bookings: Booking[];
  draft: DraftBooking | null;
  lastBooking: Booking | null;
  bookingError: string | null;
  selectedServiceId: string | null;
  setSelectedService: (id: string | null) => void;
  holdSlot: (slot: Slot, service: Service) => Promise<boolean>;
  releaseHold: () => Promise<void>;
  confirmBooking: (args: { customer_id: string; customer_name: string; method: PaymentMethod }) => Promise<Booking | null>;
  cancelBooking: (id: string, by: 'customer' | 'center') => Promise<void>;
  setStatus: (id: string, status: BookingStatus) => Promise<void>;
  expireHolds: () => void;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  slots: makeSlots(ALL_STAFF),
  bookings: [],
  draft: null,
  lastBooking: null,
  bookingError: null,
  selectedServiceId: null,

  setSelectedService: (id) => set({ selectedServiceId: id }),

  expireHolds: () => {
    const now = Date.now();
    const { slots, draft } = get();
    const expired = slots.some((s) => s.status === 'held' && s.held_until && s.held_until < now);
    if (!expired) return;
    set({
      slots: slots.map((s) =>
        s.status === 'held' && s.held_until && s.held_until < now ? { ...s, status: 'free', held_until: undefined } : s
      ),
      draft: draft && draft.held_until < now ? null : draft,
    });
  },

  holdSlot: async (slot, service) => {
    try {
      set({ bookingError: null });
      await get().releaseHold();
      const current = get().slots.find((s) => s.id === slot.id);
      if (!current || current.status !== 'free') {
        set({ bookingError: 'slot_taken' });
        return false;
      }
      const held_until = Date.now() + HOLD_MS;
      set((s) => ({
        slots: s.slots.map((x) => (x.id === slot.id ? { ...x, status: 'held', held_until } : x)),
        draft: {
          service_id: service.id,
          center_id: service.center_id,
          staff_id: slot.staff_id,
          date: slot.date,
          time: slot.time,
          slot_id: slot.id,
          held_until,
        },
      }));
      return true;
    } catch {
      set({ bookingError: 'hold_failed' });
      return false;
    }
  },

  releaseHold: async () => {
    const { draft } = get();
    if (!draft) return;
    set((s) => ({
      slots: s.slots.map((x) => (x.id === draft.slot_id ? { ...x, status: 'free', held_until: undefined } : x)),
      draft: null,
    }));
  },

  confirmBooking: async ({ customer_id, customer_name, method }) => {
    try {
      const { draft } = get();
      if (!draft) return null;
      if (draft.held_until < Date.now()) {
        await get().releaseHold();
        set({ bookingError: 'hold_expired' });
        return null;
      }
      await new Promise((r) => setTimeout(r, 600));
      const service = SERVICES.find((x) => x.id === draft.service_id)!;
      const deposit = Math.round((service.price_dzd * service.deposit_percent) / 100);
      const booking: Booking = {
        id: Crypto.randomUUID(),
        code: Crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase(),
        customer_id,
        customer_name,
        center_id: draft.center_id,
        service_id: draft.service_id,
        staff_id: draft.staff_id,
        date: draft.date,
        time: draft.time,
        status: method === 'satim_card' ? 'confirmed' : 'confirmed',
        total_dzd: service.price_dzd,
        deposit_dzd: method === 'satim_card' ? deposit : 0,
        payment_method: method,
        created_at: new Date().toISOString(),
      };
      set((s) => ({
        bookings: [booking, ...s.bookings],
        lastBooking: booking,
        draft: null,
        slots: s.slots.map((x) =>
          x.id === draft.slot_id ? { ...x, status: 'booked', held_until: undefined } : x
        ),
      }));
      return booking;
    } catch {
      set({ bookingError: 'confirm_failed' });
      return null;
    }
  },

  cancelBooking: async (id, by) => {
    try {
      await new Promise((r) => setTimeout(r, 300));
      const b = get().bookings.find((x) => x.id === id);
      if (!b) return;
      set((s) => ({
        bookings: s.bookings.map((x) =>
          x.id === id ? { ...x, status: by === 'customer' ? 'cancelled_by_customer' : 'cancelled_by_center' } : x
        ),
        slots: s.slots.map((x) =>
          x.date === b.date && x.time === b.time && x.staff_id === b.staff_id ? { ...x, status: 'free' } : x
        ),
      }));
    } catch {
      set({ bookingError: 'cancel_failed' });
    }
  },

  setStatus: async (id, status) => {
    try {
      await new Promise((r) => setTimeout(r, 150));
      set((s) => ({ bookings: s.bookings.map((x) => (x.id === id ? { ...x, status } : x)) }));
    } catch {
      set({ bookingError: 'status_failed' });
    }
  },
}));