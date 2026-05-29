import { create } from 'zustand';
import type { Rack, WorkPoint, WarehouseStats, Position3D } from '@/types';

interface SceneState {
  racks: Rack[];
  workPoints: WorkPoint[];
  stats: WarehouseStats;
  showPaths: boolean;
  showLabels: boolean;
  cameraPosition: Position3D;
  setRacks: (racks: Rack[]) => void;
  setWorkPoints: (points: WorkPoint[]) => void;
  setStats: (stats: WarehouseStats) => void;
  setShowPaths: (show: boolean) => void;
  setShowLabels: (show: boolean) => void;
  setCameraPosition: (pos: Position3D) => void;
}

export const useSceneStore = create<SceneState>((set) => ({
  racks: [],
  workPoints: [],
  stats: {
    totalAGVs: 0,
    onlineAGVs: 0,
    runningAGVs: 0,
    idleAGVs: 0,
    errorAGVs: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    activeAlarms: 0,
    avgUtilization: 0,
  },
  showPaths: true,
  showLabels: true,
  cameraPosition: { x: 40, y: 40, z: 40 },
  
  setRacks: (racks: Rack[]) => set({ racks }),
  
  setWorkPoints: (workPoints: WorkPoint[]) => set({ workPoints }),
  
  setStats: (stats: WarehouseStats) => set({ stats }),
  
  setShowPaths: (showPaths: boolean) => set({ showPaths }),
  
  setShowLabels: (showLabels: boolean) => set({ showLabels }),
  
  setCameraPosition: (cameraPosition: Position3D) => set({ cameraPosition }),
}));
