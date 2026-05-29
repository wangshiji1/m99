import { create } from 'zustand';
import type { Alarm } from '@/types';

interface AlarmState {
  alarms: Map<string, Alarm>;
  alarmList: Alarm[];
  activeAlarms: Alarm[];
  setAlarms: (alarms: Alarm[]) => void;
  addAlarm: (alarm: Alarm) => void;
  acknowledgeAlarm: (id: string) => void;
}

function sortAlarms(alarms: Map<string, Alarm>): Alarm[] {
  return Array.from(alarms.values()).sort((a, b) => b.timestamp - a.timestamp);
}

function getActiveAlarms(alarms: Map<string, Alarm>): Alarm[] {
  return Array.from(alarms.values())
    .filter(alarm => !alarm.acknowledged)
    .sort((a, b) => b.timestamp - a.timestamp);
}

export const useAlarmStore = create<AlarmState>((set) => ({
  alarms: new Map(),
  alarmList: [],
  activeAlarms: [],
  
  setAlarms: (alarms: Alarm[]) => {
    const alarmMap = new Map<string, Alarm>();
    alarms.forEach(alarm => alarmMap.set(alarm.id, alarm));
    set({ 
      alarms: alarmMap, 
      alarmList: sortAlarms(alarmMap),
      activeAlarms: getActiveAlarms(alarmMap)
    });
  },
  
  addAlarm: (alarm: Alarm) => {
    set(state => {
      const newAlarms = new Map(state.alarms);
      newAlarms.set(alarm.id, alarm);
      return { 
        alarms: newAlarms, 
        alarmList: sortAlarms(newAlarms),
        activeAlarms: getActiveAlarms(newAlarms)
      };
    });
  },
  
  acknowledgeAlarm: (id: string) => {
    set(state => {
      const alarm = state.alarms.get(id);
      if (alarm) {
        const newAlarms = new Map(state.alarms);
        newAlarms.set(id, { ...alarm, acknowledged: true });
        return { 
          alarms: newAlarms, 
          alarmList: sortAlarms(newAlarms),
          activeAlarms: getActiveAlarms(newAlarms)
        };
      }
      return state;
    });
  },
}));
