// SupaBuyer CRM — Global UI store (Zustand)
import { create } from "zustand";
import type { RouteId } from "@/lib/nav";

interface UIState {
  // Navigation
  route: RouteId;
  setRoute: (r: RouteId) => void;

  // Command palette
  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;

  // AI assistant drawer
  aiOpen: boolean;
  setAiOpen: (v: boolean) => void;

  // Notification panel
  notifOpen: boolean;
  setNotifOpen: (v: boolean) => void;

  // Global search query
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Global quick-create dialog
  quickCreateOpen: boolean;
  setQuickCreateOpen: (v: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  route: "dashboard",
  setRoute: (r) => set({ route: r }),
  commandOpen: false,
  setCommandOpen: (v) => set({ commandOpen: v }),
  aiOpen: false,
  setAiOpen: (v) => set({ aiOpen: v }),
  notifOpen: false,
  setNotifOpen: (v) => set({ notifOpen: v }),
  searchQuery: "",
  setSearchQuery: (q) => set({ searchQuery: q }),
  quickCreateOpen: false,
  setQuickCreateOpen: (v) => set({ quickCreateOpen: v }),
}));
