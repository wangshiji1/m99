import type { AGV, Rack, WorkPoint, Task, Position3D } from '@/types';
import { generateId } from '@/utils/format';

export function generateInitialRacks(): Rack[] {
  const racks: Rack[] = [];
  const zones = ['A', 'B', 'C', 'D'];
  
  zones.forEach((zone, zoneIndex) => {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const x = 8 + zoneIndex * 18 + col * 4.5;
        const z = 8 + row * 8;
        const totalSlots = 16;
        const occupiedSlots = Math.floor(Math.random() * totalSlots);
        
        racks.push({
          id: `rack-${zone}-${row}-${col}`,
          name: `${zone}-${row * 4 + col + 1}`,
          position: { x, y: 0, z },
          levels: 4,
          slots: 4,
          occupiedSlots,
          zone,
        });
      }
    }
  });
  
  return racks;
}

export function generateWorkPoints(): WorkPoint[] {
  const points: WorkPoint[] = [];
  
  const loadingPoints: Position3D[] = [
    { x: 5, y: 0, z: 30 },
    { x: 5, y: 0, z: 40 },
  ];
  
  const unloadingPoints: Position3D[] = [
    { x: 75, y: 0, z: 30 },
    { x: 75, y: 0, z: 40 },
  ];
  
  const chargingPoints: Position3D[] = [
    { x: 40, y: 0, z: 5 },
    { x: 45, y: 0, z: 5 },
    { x: 50, y: 0, z: 5 },
  ];
  
  loadingPoints.forEach((pos, i) => {
    points.push({
      id: `point-load-${i}`,
      name: `装货点-${i + 1}`,
      type: 'loading',
      position: pos,
      status: 'available',
    });
  });
  
  unloadingPoints.forEach((pos, i) => {
    points.push({
      id: `point-unload-${i}`,
      name: `卸货点-${i + 1}`,
      type: 'unloading',
      position: pos,
      status: 'available',
    });
  });
  
  chargingPoints.forEach((pos, i) => {
    points.push({
      id: `point-charge-${i}`,
      name: `充电站-${i + 1}`,
      type: 'charging',
      position: pos,
      status: 'available',
    });
  });
  
  return points;
}

export function generateInitialAGVs(workPoints: WorkPoint[]): AGV[] {
  const agvs: AGV[] = [];
  const chargingPoints = workPoints.filter(p => p.type === 'charging');
  const otherPoints = workPoints.filter(p => p.type !== 'charging');
  
  for (let i = 0; i < 6; i++) {
    const isCharging = i < 2;
    const point = isCharging 
      ? chargingPoints[i % chargingPoints.length]
      : otherPoints[i % otherPoints.length];
    
    const statuses: AGV['status'][] = ['idle', 'running', 'idle', 'running', 'charging', 'idle'];
    
    agvs.push({
      id: `agv-${i + 1}`,
      name: `AGV-${String(i + 1).padStart(3, '0')}`,
      status: statuses[i],
      position: { ...point.position },
      rotation: Math.random() * Math.PI * 2,
      battery: isCharging ? 30 + Math.random() * 20 : 40 + Math.random() * 55,
      speed: statuses[i] === 'running' ? 1 + Math.random() : 0,
      temperature: 35 + Math.random() * 15,
      currentTask: statuses[i] === 'running' ? generateId() : null,
      cargo: {
        hasCargo: i % 2 === 1,
        cargoId: i % 2 === 1 ? `cargo-${generateId()}` : null,
        weight: i % 2 === 1 ? Math.random() * 500 : 0,
      },
      online: true,
      lastUpdate: Date.now(),
      path: [],
    });
  }
  
  return agvs;
}

export function generateInitialTasks(agvs: AGV[], workPoints: WorkPoint[]): Task[] {
  const tasks: Task[] = [];
  const loadingPoints = workPoints.filter(p => p.type === 'loading');
  const unloadingPoints = workPoints.filter(p => p.type === 'unloading');
  
  const taskTypes: Task['type'][] = ['transport', 'pickup', 'delivery'];
  const priorities: Task['priority'][] = ['low', 'medium', 'high'];
  const statuses: Task['status'][] = ['executing', 'pending', 'pending', 'completed', 'completed'];
  
  for (let i = 0; i < 10; i++) {
    const status = statuses[i % statuses.length];
    const runningAgvs = agvs.filter(a => a.status === 'running');
    const agvId = status === 'executing' && runningAgvs.length > 0 
      ? runningAgvs[i % runningAgvs.length].id 
      : (status === 'completed' ? agvs[i % agvs.length].id : null);
    
    tasks.push({
      id: `task-${i + 1}`,
      name: `任务-${String(i + 1).padStart(4, '0')}`,
      type: taskTypes[i % taskTypes.length],
      status,
      agvId,
      startPoint: loadingPoints[i % loadingPoints.length].id,
      endPoint: unloadingPoints[i % unloadingPoints.length].id,
      priority: priorities[i % priorities.length],
      progress: status === 'completed' ? 100 : (status === 'executing' ? Math.random() * 80 : 0),
      createdAt: Date.now() - (10 - i) * 60000,
      startedAt: status !== 'pending' ? Date.now() - (10 - i) * 30000 : null,
      completedAt: status === 'completed' ? Date.now() - (10 - i) * 10000 : null,
    });
  }
  
  return tasks;
}
