import { create } from "zustand";

interface UserState {
  email: string | null;
  token: string | null;
  setUser: (email: string, token: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
  email: "demo@sacredrizz.com", // Default mock email for testing
  token: null,

  setUser: (email, token) => set({ email, token })
}));
