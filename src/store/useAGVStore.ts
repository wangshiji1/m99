import { create } from 'zustand';
import type { AGV, Position3D } from '@/types';

interface AGVState {
  agvs: Map<string, AGV>;
  agvList: AGV[];
  selectedAGV: string | null;
  setAGVs: (agvs: AGV[]) => void;
  updateAGV: (agv: AGV) => void;
  batchUpdateAGVs: (agvs: AGV[]) => void;
  updateAGVStatus: (id: string, status: AGV['status']) => void;
  selectAGV: (id: string | null) => void;
}

function hasAGVChanged(oldAGV: AGV | undefined, newAGV: AGV): boolean {
  if (!oldAGV) return true;
  return (
    oldAGV.position.x !== newAGV.position.x ||
    oldAGV.position.z !== newAGV.position.z ||
    oldAGV.rotation !== newAGV.rotation ||
    oldAGV.status !== newAGV.status ||
    oldAGV.cargo.hasCargo !== newAGV.cargo.hasCargo ||
    oldAGV.battery !== newAGV.battery
  );
}

export const useAGVStore = create<AGVState>((set, get) => ({
  agvs: new Map(),
  agvList: [],
  selectedAGV: null,
  
  setAGVs: (agvs: AGV[]) => {
    const agvMap = new Map<string, AGV>();
    agvs.forEach(agv => agvMap.set(agv.id, agv));
    set({ agvs: agvMap, agvList: [...agvs] });
  },
  
  updateAGV: (agv: AGV) => {
    set(state => {
      const existingAGV = state.agvs.get(agv.id);
      if (!hasAGVChanged(existingAGV, agv)) {
        return state;
      }
      const newAgvs = new Map(state.agvs);
      newAgvs.set(agv.id, agv);
      const newList = Array.from(newAgvs.values());
      return { agvs: newAgvs, agvList: newList };
    });
  },
  
  batchUpdateAGVs: (agvs: AGV[]) => {
    set(state => {
      let hasChanges = false;
      const newAgvs = new Map(state.agvs);
      
      for (const agv of agvs) {
        const existingAGV = state.agvs.get(agv.id);
        if (hasAGVChanged(existingAGV, agv)) {
          hasChanges = true;
          newAgvs.set(agv.id, agv);
        }
      }
      
      if (!hasChanges) {
        return state;
      }
      
      const newList = Array.from(newAgvs.values());
      return { agvs: newAgvs, agvList: newList };
    });
  },
  
  updateAGVStatus: (id: string, status: AGV['status']) => {
    set(state => {
      const agv = state.agvs.get(id);
      if (agv && agv.status !== status) {
        const newAgvs = new Map(state.agvs);
        const updatedAGV = { ...agv, status, lastUpdate: Date.now() };
        newAgvs.set(id, updatedAGV);
        const newList = Array.from(newAgvs.values());
        return { agvs: newAgvs, agvList: newList };
      }
      return state;
    });
  },
  
  selectAGV: (id: string | null) => {
    set({ selectedAGV: id });
  },
}));
