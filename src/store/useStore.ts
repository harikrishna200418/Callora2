import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface UserProfile {
  uid: string;
  phoneNumber: string;
  displayName: string;
  bio?: string;
  photoURL?: string;
  batteryProtectionLevel: number; // 7 means 7%
}

interface AppState {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  updateUser: (data: Partial<UserProfile>) => void;
  activeCall: {
    id: string;
    callerName: string;
    duration: number; // in seconds
    isCriticalBattery: boolean;
  } | null;
  setActiveCall: (call: AppState['activeCall']) => void;
  updateCallDuration: (duration: number) => void;
  setCriticalBatteryAlert: (isCritical: boolean) => void;
  endCall: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      updateUser: (data) => set((state) => ({ 
        user: state.user ? { ...state.user, ...data } : null 
      })),
      activeCall: null,
      setActiveCall: (call) => set({ activeCall: call }),
      updateCallDuration: (duration) => set((state) => ({
        activeCall: state.activeCall ? { ...state.activeCall, duration } : null
      })),
      setCriticalBatteryAlert: (isCritical) => set((state) => ({
        activeCall: state.activeCall ? { ...state.activeCall, isCriticalBattery: isCritical } : null
      })),
      endCall: () => set({ activeCall: null })
    }),
    {
      name: 'callshield-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
