import type { AGV, Alarm, WarehouseStats, Task, WebSocketMessage } from '@/types';
import { generateId } from '@/utils/format';
import { AGVSimulator } from '../simulation/AGVSimulator';
import { generateInitialRacks, generateWorkPoints, generateInitialAGVs, generateInitialTasks } from '../simulation/mockData';

export type MessageHandler = (message: WebSocketMessage) => void;

export class MockWebSocketServer {
  private handlers: Set<MessageHandler>;
  private agvSimulator: AGVSimulator | null;
  private animationFrame: number | null;
  private lastTime: number;
  private lastUpdateTime: number;
  private updateInterval: number;
  private tasks: Map<string, Task>;
  private alarms: Map<string, Alarm>;

  constructor() {
    this.handlers = new Set();
    this.agvSimulator = null;
    this.animationFrame = null;
    this.lastTime = performance.now();
    this.lastUpdateTime = 0;
    this.updateInterval = 1000 / 15;
    this.tasks = new Map();
    this.alarms = new Map();
  }

  connect() {
    const workPoints = generateWorkPoints();
    const agvs = generateInitialAGVs(workPoints);
    const tasks = generateInitialTasks(agvs, workPoints);
    
    this.agvSimulator = new AGVSimulator(agvs);
    
    tasks.forEach(task => this.tasks.set(task.id, task));
    
    setTimeout(() => {
      this.send({
        type: 'agv_update',
        data: agvs,
        timestamp: Date.now(),
      });
      
      this.send({
        type: 'task_update',
        data: tasks,
        timestamp: Date.now(),
      });
    }, 100);

    this.lastTime = performance.now();
    this.startSimulation();
    
    this.startRandomAlarms();
    this.startTaskSimulation();
  }

  disconnect() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  subscribe(handler: MessageHandler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  private send(message: WebSocketMessage) {
    this.handlers.forEach(handler => handler(message));
  }

  private startSimulation() {
    const animate = () => {
      const currentTime = performance.now();
      const deltaTime = (currentTime - this.lastTime) / 1000;
      this.lastTime = currentTime;

      if (this.agvSimulator) {
        this.agvSimulator.update(deltaTime);
        if (currentTime - this.lastUpdateTime >= this.updateInterval) {
          this.lastUpdateTime = currentTime;
          const updatedAGVs = this.agvSimulator.getAllAGVs();
          this.send({
            type: 'agv_update',
            data: updatedAGVs,
            timestamp: Date.now(),
          });
          this.updateStats(updatedAGVs);
        }
      }

      this.animationFrame = requestAnimationFrame(animate);
    };

    this.animationFrame = requestAnimationFrame(animate);
  }

  private updateStats(agvs: AGV[]) {
    const totalAGVs = agvs.length;
    const onlineAGVs = agvs.filter(a => a.online).length;
    const runningAGVs = agvs.filter(a => a.status === 'running').length;
    const idleAGVs = agvs.filter(a => a.status === 'idle').length;
    const errorAGVs = agvs.filter(a => a.status === 'error').length;
    
    const totalTasks = this.tasks.size;
    const completedTasks = Array.from(this.tasks.values()).filter(t => t.status === 'completed').length;
    const pendingTasks = Array.from(this.tasks.values()).filter(t => t.status === 'pending').length;
    const activeAlarms = Array.from(this.alarms.values()).filter(a => !a.acknowledged).length;
    
    const avgUtilization = totalAGVs > 0 ? (runningAGVs / totalAGVs) * 100 : 0;

    const stats: WarehouseStats = {
      totalAGVs,
      onlineAGVs,
      runningAGVs,
      idleAGVs,
      errorAGVs,
      totalTasks,
      completedTasks,
      pendingTasks,
      activeAlarms,
      avgUtilization,
    };

    this.send({
      type: 'stats_update',
      data: stats,
      timestamp: Date.now(),
    });
  }

  private startRandomAlarms() {
    setInterval(() => {
      if (Math.random() < 0.1) {
        const agvIds = ['agv-1', 'agv-2', 'agv-3', 'agv-4', 'agv-5', 'agv-6'];
        const agvId = agvIds[Math.floor(Math.random() * agvIds.length)];
        
        const alarmTypes = [
          { type: 'battery_low', level: 'warning' as Alarm['level'], message: '电量过低' },
          { type: 'obstacle_detected', level: 'info' as Alarm['level'], message: '检测到障碍物' },
          { type: 'temperature_high', level: 'warning' as Alarm['level'], message: '温度过高' },
          { type: 'path_blocked', level: 'error' as Alarm['level'], message: '路径受阻' },
        ];
        
        const alarmType = alarmTypes[Math.floor(Math.random() * alarmTypes.length)];
        
        const alarm: Alarm = {
          id: generateId(),
          agvId,
          ...alarmType,
          timestamp: Date.now(),
          acknowledged: false,
        };
        
        this.alarms.set(alarm.id, alarm);
        
        this.send({
          type: 'alarm',
          data: alarm,
          timestamp: Date.now(),
        });
      }
    }, 10000);
  }

  private startTaskSimulation() {
    setInterval(() => {
      this.tasks.forEach((task, id) => {
        if (task.status === 'executing') {
          const newProgress = Math.min(100, task.progress + Math.random() * 2);
          task.progress = newProgress;
          
          if (newProgress >= 100) {
            task.status = 'completed';
            task.completedAt = Date.now();
          }
          
          this.send({
            type: 'task_update',
            data: [task],
            timestamp: Date.now(),
          });
        }
      });
    }, 1000);
  }

  getInitialData() {
    const racks = generateInitialRacks();
    const workPoints = generateWorkPoints();
    const agvs = generateInitialAGVs(workPoints);
    const tasks = generateInitialTasks(agvs, workPoints);
    
    return { racks, workPoints, agvs, tasks };
  }
}

export const mockServer = new MockWebSocketServer();
