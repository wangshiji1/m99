import { useEffect, useRef } from 'react';
import { useAGVStore } from '@/store/useAGVStore';
import { useTaskStore } from '@/store/useTaskStore';
import { useAlarmStore } from '@/store/useAlarmStore';
import { useSceneStore } from '@/store/useSceneStore';
import { mockServer } from '@/services/websocket/mockServer';
import type { AGV, Task, Alarm, WarehouseStats } from '@/types';

export function useSimulation() {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const initialData = mockServer.getInitialData();
    useSceneStore.getState().setRacks(initialData.racks);
    useSceneStore.getState().setWorkPoints(initialData.workPoints);
    useAGVStore.getState().setAGVs(initialData.agvs);
    useTaskStore.getState().setTasks(initialData.tasks);

    const unsubscribe = mockServer.subscribe((message) => {
      switch (message.type) {
        case 'agv_update': {
          const agvs = message.data as AGV[];
          useAGVStore.getState().batchUpdateAGVs(agvs);
          break;
        }
        case 'task_update': {
          const tasks = message.data as Task[];
          tasks.forEach(task => {
            useTaskStore.getState().updateTask(task);
            if (task.agvId) {
              const agvStore = useAGVStore.getState();
              const agv = agvStore.agvs.get(task.agvId);
              if (agv) {
                let newStatus: AGV['status'] = agv.status;
                if (task.status === 'executing') {
                  newStatus = 'running';
                } else if (task.status === 'completed' || task.status === 'failed') {
                  newStatus = 'idle';
                }
                if (agv.status !== newStatus) {
                  agvStore.updateAGVStatus(task.agvId, newStatus);
                }
              }
            }
          });
          break;
        }
        case 'alarm': {
          const alarm = message.data as Alarm;
          useAlarmStore.getState().addAlarm(alarm);
          break;
        }
        case 'stats_update': {
          const stats = message.data as WarehouseStats;
          useSceneStore.getState().setStats(stats);
          break;
        }
      }
    });

    mockServer.connect();

    return () => {
      unsubscribe();
      mockServer.disconnect();
    };
  }, []);

  return null;
}
