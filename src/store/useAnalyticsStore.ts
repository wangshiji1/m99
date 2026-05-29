import { create } from 'zustand';
import type { AGVStatistics, TrajectoryRecord, TrajectoryPoint, TrajectoryEvent, ReplayState } from '@/types';
import { generateId } from '@/utils/format';

interface AnalyticsState {
  agvStatistics: Map<string, AGVStatistics>;
  statisticsList: AGVStatistics[];
  trajectoryRecords: TrajectoryRecord[];
  currentTrajectory: TrajectoryPoint[];
  replayState: ReplayState;
  setAGVStatistics: (stats: AGVStatistics[]) => void;
  updateAGVStatistics: (stat: AGVStatistics) => void;
  addTrajectoryRecord: (record: TrajectoryRecord) => void;
  setCurrentTrajectory: (points: TrajectoryPoint[]) => void;
  setReplayState: (state: Partial<ReplayState>) => void;
  generateMockRecords: (agvNames: Map<string, string>) => void;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  agvStatistics: new Map(),
  statisticsList: [],
  trajectoryRecords: [],
  currentTrajectory: [],
  replayState: {
    isPlaying: false,
    speed: 1,
    currentTime: 0,
    startTime: 0,
    endTime: 0,
    selectedRecordId: null,
  },

  setAGVStatistics: (stats: AGVStatistics[]) => {
    const map = new Map<string, AGVStatistics>();
    stats.forEach(s => map.set(s.agvId, s));
    set({ agvStatistics: map, statisticsList: [...stats] });
  },

  updateAGVStatistics: (stat: AGVStatistics) => {
    set(state => {
      const map = new Map(state.agvStatistics);
      map.set(stat.agvId, stat);
      return { agvStatistics: map, statisticsList: Array.from(map.values()) };
    });
  },

  addTrajectoryRecord: (record: TrajectoryRecord) => {
    set(state => ({
      trajectoryRecords: [record, ...state.trajectoryRecords].slice(0, 100),
    }));
  },

  setCurrentTrajectory: (points: TrajectoryPoint[]) => {
    set({ currentTrajectory: points });
  },

  setReplayState: (partial: Partial<ReplayState>) => {
    set(state => ({
      replayState: { ...state.replayState, ...partial },
    }));
  },

  generateMockRecords: (agvNames: Map<string, string>) => {
    const records: TrajectoryRecord[] = [];
    const now = Date.now();
    const eventTypes: TrajectoryEvent['type'][] = ['start', 'stop', 'turn', 'pickup', 'delivery', 'fault', 'obstacle', 'low_battery'];
    const eventDescriptions: Record<TrajectoryEvent['type'], string> = {
      start: '任务开始执行',
      stop: '任务暂停',
      turn: '转弯',
      pickup: '取货完成',
      delivery: '送货完成',
      fault: '检测到故障',
      obstacle: '检测到障碍物',
      low_battery: '电量低于阈值',
    };

    agvNames.forEach((name, id) => {
      for (let r = 0; r < 3; r++) {
        const startTime = now - (r + 1) * 3600 * 1000 - Math.random() * 1800 * 1000;
        const endTime = startTime + 20 * 60 * 1000 + Math.random() * 40 * 60 * 1000;
        const points: TrajectoryPoint[] = [];
        const events: TrajectoryEvent[] = [];
        const steps = 60 + Math.floor(Math.random() * 60);
        let cx = 10 + Math.random() * 60;
        let cz = 10 + Math.random() * 40;

        for (let i = 0; i < steps; i++) {
          const t = i / steps;
          cx += (Math.random() - 0.5) * 4;
          cz += (Math.random() - 0.5) * 4;
          cx = Math.max(5, Math.min(75, cx));
          cz = Math.max(5, Math.min(55, cz));

          points.push({
            agvId: id,
            position: { x: cx, y: 0, z: cz },
            timestamp: startTime + t * (endTime - startTime),
            speed: 0.5 + Math.random() * 1.5,
          });

          if (Math.random() < 0.08) {
            const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
            events.push({
              timestamp: points[points.length - 1].timestamp,
              type: eventType,
              position: { x: cx, y: 0, z: cz },
              description: eventDescriptions[eventType],
            });
          }
        }

        let distance = 0;
        for (let i = 1; i < points.length; i++) {
          const dx = points[i].position.x - points[i - 1].position.x;
          const dz = points[i].position.z - points[i - 1].position.z;
          distance += Math.sqrt(dx * dx + dz * dz);
        }

        records.push({
          id: generateId(),
          agvId: id,
          agvName: name,
          points,
          startTime,
          endTime,
          distance: Math.round(distance * 100) / 100,
          avgSpeed: Math.round((distance / ((endTime - startTime) / 1000)) * 100) / 100,
          maxSpeed: Math.round(Math.max(...points.map(p => p.speed)) * 100) / 100,
          events,
        });
      }
    });

    records.sort((a, b) => b.startTime - a.startTime);
    set({ trajectoryRecords: records });
  },
}));
