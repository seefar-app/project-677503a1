import { create } from 'zustand';
import * as Crypto from 'expo-crypto';
import { Language, Role, User } from '@/types';
import { applyRTL } from '@/constants/i18n';

const DEMO_OTP = '123456';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isSubmitting: boolean;
  authError: string | null;
  language: Language;
  pendingPhone: string | null;
  pendingSignup: { full_name: string; role: Role; center_name?: string } | null;
  setLanguage: (l: Language) => void;
  requestOtp: (phone: string, signup?: { full_name: string; role: Role; center_name?: string }) => Promise<boolean>;
  login: (code: string) => Promise<boolean>;
  signup: (phone: string, full_name: string, role: Role, center_name?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  clearError: () => void;
}

const phoneOk = (p: string) => /^(\+213|0)(5|6|7)\d{8}$/.test(p.replace(/\s/g, ''));

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isInitializing: true,
  isSubmitting: false,
  authError: null,
  language: 'ar',
  pendingPhone: null,
  pendingSignup: null,

  setLanguage: (l) => {
    applyRTL(l);
    set((s) => ({ language: l, user: s.user ? { ...s.user, preferred_language: l } : s.user }));
  },

  initializeAuth: async () => {
    try {
      await new Promise((r) => setTimeout(r, 700));
      applyRTL(get().language);
    } catch {
      set({ authError: null });
    } finally {
      set({ isInitializing: false });
    }
  },

  requestOtp: async (phone, signup) => {
    set({ isSubmitting: true, authError: null });
    try {
      await new Promise((r) => setTimeout(r, 400));
      if (!phoneOk(phone)) {
        set({ authError: get().language === 'ar' ? 'أدخلي رقم هاتف جزائري صحيح' : 'Entrez un numéro algérien valide' });
        return false;
      }
      set({ pendingPhone: phone.replace(/\s/g, ''), pendingSignup: signup ?? null });
      return true;
    } catch {
      set({ authError: 'Erreur réseau. Réessayez.' });
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  login: async (code) => {
    set({ isSubmitting: true, authError: null });
    try {
      await new Promise((r) => setTimeout(r, 500));
      if (code !== DEMO_OTP) {
        set({ authError: get().language === 'ar' ? 'الرمز غير صحيح، حاولي مجددا' : 'Code incorrect, réessayez' });
        return false;
      }
      const { pendingPhone, pendingSignup, language } = get();
      const user: User = {
        id: Crypto.randomUUID(),
        phone: pendingPhone ?? '+213555000000',
        full_name: pendingSignup?.full_name ?? 'Amina Benali',
        role: pendingSignup?.role ?? 'customer',
        preferred_language: language,
        center_name: pendingSignup?.center_name,
        created_at: new Date().toISOString(),
      };
      set({ user, isAuthenticated: true, pendingPhone: null, pendingSignup: null });
      return true;
    } catch {
      set({ authError: 'Erreur réseau. Réessayez.' });
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  signup: async (phone, full_name, role, center_name) => {
    return get().requestOtp(phone, { full_name, role, center_name });
  },

  logout: async () => {
    set({ isSubmitting: true });
    try {
      await new Promise((r) => setTimeout(r, 200));
      set({ user: null, isAuthenticated: false, authError: null });
    } finally {
      set({ isSubmitting: false });
    }
  },

  clearError: () => set({ authError: null }),
}));