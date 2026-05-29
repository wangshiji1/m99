import { create } from 'zustand';
import type { PlannedPath } from '@/types';

interface PathStore {
  plannedPaths: PlannedPath[];
  activePathId: string | null;
  addPath: (path: PlannedPath) => void;
  removePath: (id: string) => void;
  setActivePath: (id: string | null) => void;
  clearPaths: () => void;
}

export const usePathStore = create<PathStore>((set) => ({
  plannedPaths: [],
  activePathId: null,

  addPath: (path: PlannedPath) => {
    set(state => ({
      plannedPaths: [...state.plannedPaths, path],
    }));
  },

  removePath: (id: string) => {
    set(state => ({
      plannedPaths: state.plannedPaths.filter(p => p.id !== id),
      activePathId: state.activePathId === id ? null : state.activePathId,
    }));
  },

  setActivePath: (id: string | null) => {
    set({ activePathId: id });
  },

  clearPaths: () => {
    set({ plannedPaths: [], activePathId: null });
  },
}));
