import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_CITIZEN_PROFILE, INITIAL_COMPLAINTS, INITIAL_NOTIFICATIONS } from '../constants/mockData';
import { TRANSLATIONS, TranslationStrings } from '../constants/translations';
import { authService } from '../services/authService';
import { complaintService } from '../services/complaintService';
import { notificationService } from '../services/notificationService';
import {
  AIAnalysisResult,
  CitizenProfile,
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  GrievanceDraft,
  NotificationItem,
} from '../types/civic';

export type ComplaintFilterOption = 'All' | ComplaintStatus;

interface CivicContextValue {
  isHydrated: boolean;
  isAuthenticated: boolean;
  profile: CitizenProfile;
  t: TranslationStrings;
  complaints: Complaint[];
  notifications: NotificationItem[];
  unreadCount: number;
  draft: GrievanceDraft;
  setDraft: React.Dispatch<React.SetStateAction<GrievanceDraft>>;
  resetDraft: () => void;
  complaintsFilter: ComplaintFilterOption;
  setComplaintsFilter: (filter: ComplaintFilterOption) => void;
  focusedComplaintId: string | null;
  setFocusedComplaintId: (id: string | null) => void;
  signIn: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  verifyOtpSignIn: (phone: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  register: (params: {
    fullName: string;
    phone: string;
    email: string;
    ward: string;
    address: string;
    password: string;
  }) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updated: CitizenProfile) => Promise<void>;
  submitComplaintFromAnalysis: (
    analysis: AIAnalysisResult,
    selectedCategory: ComplaintCategory
  ) => Promise<Complaint>;
  rateComplaint: (complaintId: string, rating: number) => Promise<void>;
  deleteComplaint: (complaintId: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const initialDraft: GrievanceDraft = {
  category: 'Road and Infrastructure',
  description: '',
  location: 'Main Street, Sector 14',
  ward: 'Downtown',
  photos: [],
};

const CivicContext = createContext<CivicContextValue | undefined>(undefined);

export function CivicProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<CitizenProfile>(DEFAULT_CITIZEN_PROFILE);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [draft, setDraft] = useState<GrievanceDraft>(initialDraft);
  const [complaintsFilter, setComplaintsFilter] = useState<ComplaintFilterOption>('All');
  const [focusedComplaintId, setFocusedComplaintId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [session, loadedProfile, loadedComplaints, loadedNotifications] =
          await Promise.all([
            authService.getSession(),
            authService.getProfile(),
            complaintService.loadComplaints(),
            notificationService.loadNotifications(),
          ]);

        if (!mounted) return;
        setIsAuthenticated(Boolean(session?.isAuthenticated));
        setProfile(loadedProfile);
        setComplaints(loadedComplaints);
        setNotifications(loadedNotifications);
      } finally {
        if (mounted) setIsHydrated(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Poll backend periodically when signed in so officer updates & completion notifications appear live
  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setInterval(async () => {
      try {
        const [latestComplaints, latestNotifs] = await Promise.all([
          complaintService.loadComplaints(),
          notificationService.loadNotifications(),
        ]);
        setComplaints(latestComplaints);
        setNotifications(latestNotifs);
      } catch {
        // ignore background poll errors
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [isAuthenticated]);

  const resetDraft = useCallback(() => {
    setDraft({
      ...initialDraft,
      location: profile.primaryAddress || 'Main Street, Sector 14',
      ward: profile.ward || 'Downtown',
    });
  }, [profile.primaryAddress, profile.ward]);

  const signIn = useCallback(async (identifier: string, password: string) => {
    const res = await authService.signInWithPassword(identifier, password);
    if (res.success && res.profile) {
      setProfile(res.profile);
      setIsAuthenticated(true);
      const [userComplaints, userNotifications] = await Promise.all([
        complaintService.loadComplaints(),
        notificationService.loadNotifications(),
      ]);
      setComplaints(userComplaints);
      setNotifications(userNotifications);
      setDraft({
        ...initialDraft,
        location: res.profile.primaryAddress || 'Main Street, Sector 14',
        ward: res.profile.ward || 'Downtown',
      });
      return { success: true };
    }
    return { success: false, error: res.error || 'Unable to sign in.' };
  }, []);

  const verifyOtpSignIn = useCallback(async (phone: string, otp: string) => {
    const res = await authService.verifyOtp(phone, otp);
    if (res.success && res.profile) {
      setProfile(res.profile);
      setIsAuthenticated(true);
      return { success: true };
    }
    return { success: false, error: res.error || 'OTP verification failed.' };
  }, []);

  const register = useCallback(
    async (params: {
      fullName: string;
      phone: string;
      email: string;
      ward: string;
      address: string;
      password: string;
    }) => {
      const res = await authService.registerCitizen(params);
      if (res.success && res.profile) {
        setProfile(res.profile);
        setIsAuthenticated(true);
        // Fresh account starts with zero complaints and notifications
        await Promise.all([
          complaintService.saveComplaints([]),
          notificationService.saveNotifications([]),
        ]);
        setComplaints([]);
        setNotifications([]);
        setDraft({
          ...initialDraft,
          location: res.profile.primaryAddress || 'Main Street, Sector 14',
          ward: res.profile.ward || 'Downtown',
        });
        return { success: true };
      }
      return { success: false, error: res.error || 'Registration failed.' };
    },
    []
  );

  const signOut = useCallback(async () => {
    await authService.signOut();
    setComplaints([]);
    setNotifications([]);
    setIsAuthenticated(false);
  }, []);

  const updateProfile = useCallback(async (updated: CitizenProfile) => {
    const saved = await authService.saveProfile(updated);
    setProfile(saved);
  }, []);

  const submitComplaintFromAnalysis = useCallback(
    async (analysis: AIAnalysisResult, selectedCategory: ComplaintCategory) => {
      const { complaint, allComplaints } = await complaintService.submitComplaint({
        draft,
        analysis,
        selectedCategory,
        citizenName: profile.fullName,
      });
      setComplaints(allComplaints);
      const updatedNotifs = await notificationService.addSubmissionNotification(complaint);
      setNotifications(updatedNotifs);
      resetDraft();
      return complaint;
    },
    [draft, profile.fullName, resetDraft]
  );

  const rateComplaint = useCallback(async (complaintId: string, rating: number) => {
    const updated = await complaintService.rateComplaint(complaintId, rating);
    setComplaints(updated);
  }, []);

  const deleteComplaint = useCallback(async (complaintId: string) => {
    const [updatedComplaints, updatedNotifs] = await Promise.all([
      complaintService.deleteComplaint(complaintId),
      notificationService.removeNotificationsForComplaint(complaintId),
    ]);
    setComplaints(updatedComplaints);
    setNotifications(updatedNotifs);
    setFocusedComplaintId((prev) => (prev === complaintId ? null : prev));
  }, []);

  const markNotificationRead = useCallback(async (id: string) => {
    const updated = await notificationService.markAsRead(id);
    setNotifications(updated);
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    const updated = await notificationService.markAllAsRead();
    setNotifications(updated);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const t = useMemo(
    () => TRANSLATIONS[profile.language] ?? TRANSLATIONS.English,
    [profile.language]
  );

  return (
    <CivicContext.Provider
      value={{
        isHydrated,
        isAuthenticated,
        profile,
        t,
        complaints,
        notifications,
        unreadCount,
        draft,
        setDraft,
        resetDraft,
        complaintsFilter,
        setComplaintsFilter,
        focusedComplaintId,
        setFocusedComplaintId,
        signIn,
        verifyOtpSignIn,
        register,
        signOut,
        updateProfile,
        submitComplaintFromAnalysis,
        rateComplaint,
        deleteComplaint,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </CivicContext.Provider>
  );
}

export function useCivicStore(): CivicContextValue {
  const ctx = useContext(CivicContext);
  if (!ctx) {
    throw new Error('useCivicStore must be used inside CivicProvider');
  }
  return ctx;
}
