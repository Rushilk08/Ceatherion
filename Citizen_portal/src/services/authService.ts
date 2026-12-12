import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_CITIZEN_PROFILE } from '../constants/mockData';
import { CitizenProfile } from '../types/civic';
import { apiFetch, clearAuthToken, setAuthToken } from './apiConfig';
import { STORAGE_KEYS } from './storageKeys';

export interface AuthSession {
  isAuthenticated: boolean;
  citizenId: string;
  identifier: string;
  signedInAt: string;
}

interface StoredAccount {
  identifier: string;
  password: string;
  profile: CitizenProfile;
}

const DEFAULT_DEMO_ACCOUNT: StoredAccount = {
  identifier: DEFAULT_CITIZEN_PROFILE.phone,
  password: 'Password123',
  profile: DEFAULT_CITIZEN_PROFILE,
};

async function getAccounts(): Promise<StoredAccount[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.REGISTERED_USERS);
    if (!raw) {
      await AsyncStorage.setItem(
        STORAGE_KEYS.REGISTERED_USERS,
        JSON.stringify([DEFAULT_DEMO_ACCOUNT])
      );
      return [DEFAULT_DEMO_ACCOUNT];
    }
    const parsed = JSON.parse(raw) as StoredAccount[];
    return parsed.length > 0 ? parsed : [DEFAULT_DEMO_ACCOUNT];
  } catch {
    return [DEFAULT_DEMO_ACCOUNT];
  }
}

export const authService = {
  async getSession(): Promise<AuthSession | null> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  },

  async getProfile(): Promise<CitizenProfile> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE);
      if (raw) {
        return JSON.parse(raw) as CitizenProfile;
      }
      await AsyncStorage.setItem(
        STORAGE_KEYS.PROFILE,
        JSON.stringify(DEFAULT_CITIZEN_PROFILE)
      );
      return DEFAULT_CITIZEN_PROFILE;
    } catch {
      return DEFAULT_CITIZEN_PROFILE;
    }
  },

  async saveProfile(profile: CitizenProfile): Promise<CitizenProfile> {
    const normalized: CitizenProfile = {
      ...profile,
      firstName: profile.fullName.trim().split(/\s+/)[0] || profile.firstName,
    };
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(normalized));
    return normalized;
  },

  async signInWithPassword(
    identifier: string,
    password: string
  ): Promise<{ success: boolean; profile?: CitizenProfile; error?: string }> {
    const cleanId = identifier.trim();
    if (!cleanId) {
      return { success: false, error: 'Mobile number or email is required.' };
    }
    if (!password || password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    // Try live backend login first (supports both email and mobile number)
    try {
      const res = await apiFetch<{ token: string; user: any }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier: cleanId, email: cleanId, password }),
      });
      if (res.token && res.user) {
        await setAuthToken(res.token);
        const fullName = res.user.full_name || res.user.name || 'Citizen';
        const profile: CitizenProfile = {
          ...DEFAULT_CITIZEN_PROFILE,
          id: res.user.id,
          citizenId: res.user.badgeNumber || `CIV-${String(res.user.id).slice(0, 6).toUpperCase()}`,
          fullName,
          firstName: fullName.split(/\s+/)[0] || fullName,
          email: res.user.email,
          phone: res.user.phone || DEFAULT_CITIZEN_PROFILE.phone,
        };
        const session: AuthSession = {
          isAuthenticated: true,
          citizenId: profile.citizenId,
          identifier: cleanId,
          signedInAt: new Date().toISOString(),
        };
        await AsyncStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
        await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
        return { success: true, profile };
      }
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('invalid') || msg.includes('required')) {
        return { success: false, error: msg };
      }
      // Fall back to local demo accounts only when backend is unreachable
    }

    const accounts = await getAccounts();
    const cleanDigits = cleanId.replace(/\D/g, '');
    const match = accounts.find((acc) => {
      const accDigits = acc.identifier.replace(/\D/g, '');
      return (
        acc.identifier.toLowerCase() === cleanId.toLowerCase() ||
        acc.profile.email.toLowerCase() === cleanId.toLowerCase() ||
        (cleanDigits.length >= 10 && accDigits.endsWith(cleanDigits.slice(-10)))
      );
    });

    if (!match || match.password !== password) {
      return { success: false, error: 'Invalid email/mobile or password.' };
    }

    const profile = match.profile;
    const session: AuthSession = {
      isAuthenticated: true,
      citizenId: profile.citizenId,
      identifier: cleanId,
      signedInAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    return { success: true, profile };
  },

  async requestOtp(phone: string): Promise<{ success: boolean; demoOtp: string; error?: string }> {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      return { success: false, demoOtp: '', error: 'Enter a valid 10-digit mobile number.' };
    }
    return { success: true, demoOtp: '482910' };
  },

  async verifyOtp(
    phone: string,
    otp: string
  ): Promise<{ success: boolean; profile?: CitizenProfile; error?: string }> {
    if (otp.trim().length !== 6) {
      return { success: false, error: 'Enter the 6-digit verification code.' };
    }
    if (otp.trim() !== '482910' && otp.trim() !== '123456') {
      return { success: false, error: 'Invalid OTP code. Use demo code 482910.' };
    }
    const profile = await this.getProfile();
    const session: AuthSession = {
      isAuthenticated: true,
      citizenId: profile.citizenId,
      identifier: phone.trim(),
      signedInAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    return { success: true, profile };
  },

  async registerCitizen(params: {
    fullName: string;
    phone: string;
    email: string;
    ward: string;
    address: string;
    password: string;
  }): Promise<{ success: boolean; profile?: CitizenProfile; error?: string }> {
    const cleanName = params.fullName.trim();
    if (cleanName.length < 2) {
      return { success: false, error: 'Please enter your full name.' };
    }
    const digits = params.phone.replace(/\D/g, '');
    if (digits.length < 10) {
      return { success: false, error: 'Please enter a valid mobile number.' };
    }
    if (!params.password || params.password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const resolvedEmail =
      params.email.trim() || `${cleanName.toLowerCase().replace(/\s+/g, '.')}@civic.local`;

    // Try registering on live backend (Supabase) first
    let backendUserId: string | null = null;
    try {
      const res = await apiFetch<{ token: string; user: any }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: cleanName,
          email: resolvedEmail,
          phone: params.phone.trim(),
          password: params.password,
          role: 'citizen',
        }),
      });
      if (res.token && res.user) {
        await setAuthToken(res.token);
        backendUserId = res.user.id;
      }
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('already exists') || msg.toLowerCase().includes('required')) {
        return { success: false, error: msg };
      }
      // Offline fallback continues to AsyncStorage
    }

    const newProfile: CitizenProfile = {
      ...DEFAULT_CITIZEN_PROFILE,
      id: backendUserId || `citizen-${Date.now()}`,
      citizenId: `HN23-${randomCode}`,
      fullName: cleanName,
      firstName: cleanName.split(/\s+/)[0] || cleanName,
      phone: params.phone.trim(),
      email: resolvedEmail,
      primaryAddress: params.address.trim() || 'Sector 14, Downtown',
      ward: params.ward.trim() || 'Downtown',
      savedAddresses: [
        {
          id: `addr-${Date.now()}`,
          label: 'Primary',
          address: params.address.trim() || 'Sector 14, Downtown',
          ward: params.ward.trim() || 'Downtown',
          isDefault: true,
        },
      ],
    };

    const accounts = await getAccounts();
    const updatedAccounts: StoredAccount[] = [
      ...accounts,
      {
        identifier: params.phone.trim(),
        password: params.password,
        profile: newProfile,
      },
    ];

    await AsyncStorage.setItem(STORAGE_KEYS.REGISTERED_USERS, JSON.stringify(updatedAccounts));
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));
    await AsyncStorage.setItem(
      STORAGE_KEYS.AUTH_SESSION,
      JSON.stringify({
        isAuthenticated: true,
        citizenId: newProfile.citizenId,
        identifier: params.phone.trim(),
        signedInAt: new Date().toISOString(),
      } satisfies AuthSession)
    );

    return { success: true, profile: newProfile };
  },

  async signOut(): Promise<void> {
    await clearAuthToken();
    await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  },
};
