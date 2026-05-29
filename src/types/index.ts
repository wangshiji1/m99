export type AGVStatus = 'idle' | 'running' | 'loading' | 'error' | 'charging';

export type TaskStatus = 'pending' | 'assigned' | 'executing' | 'completed' | 'failed';

export type TaskType = 'transport' | 'pickup' | 'delivery';

export type TaskPriority = 'low' | 'medium' | 'high';

export type WorkPointType = 'storage' | 'loading' | 'unloading' | 'charging';

export type WorkPointStatus = 'available' | 'occupied' | 'maintenance';

export type AlarmLevel = 'info' | 'warning' | 'error' | 'critical';

export interface Position3D {
  x: number;
  y: number;
  z: number;
}

export interface AGV {
  id: string;
  name: string;
  status: AGVStatus;
  position: Position3D;
  rotation: number;
  battery: number;
  speed: number;
  temperature: number;
  currentTask: string | null;
  cargo: {
    hasCargo: boolean;
    cargoId: string | null;
    weight: number;
  };
  online: boolean;
  lastUpdate: number;
  path?: Position3D[];
}

export interface Task {
  id: string;
  name: string;
  type: TaskType;
  status: TaskStatus;
  agvId: string | null;
  startPoint: string;
  endPoint: string;
  priority: TaskPriority;
  progress: number;
  createdAt: number;
  startedAt: number | null;
  completedAt: number | null;
}

export interface WorkPoint {
  id: string;
  name: string;
  type: WorkPointType;
  position: Position3D;
  status: WorkPointStatus;
}

export interface Rack {
  id: string;
  name: string;
  position: Position3D;
  levels: number;
  slots: number;
  occupiedSlots: number;
  zone: string;
}

export interface Alarm {
  id: string;
  agvId: string;
  type: string;
  level: AlarmLevel;
  message: string;
  timestamp: number;
  acknowledged: boolean;
}

export interface TrajectoryPoint {
  agvId: string;
  position: Position3D;
  timestamp: number;
  speed: number;
}

export interface WarehouseStats {
  totalAGVs: number;
  onlineAGVs: number;
  runningAGVs: number;
  idleAGVs: number;
  errorAGVs: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  activeAlarms: number;
  avgUtilization: number;
}

export interface WebSocketMessage {
  type: 'agv_update' | 'task_update' | 'alarm' | 'stats_update' | 'trajectory';
  data: unknown;
  timestamp: number;
}

export interface GridNode {
  x: number;
  z: number;
  walkable: boolean;
  cost: number;
}

export interface PlannedPath {
  id: string;
  agvId: string;
  points: Position3D[];
  distance: number;
  estimatedTime: number;
  congestionLevel: number;
  createdAt: number;
}

export interface AGVStatistics {
  agvId: string;
  agvName: string;
  totalRunTime: number;
  totalIdleTime: number;
  totalChargingTime: number;
  taskCount: number;
  completedTaskCount: number;
  failedTaskCount: number;
  faultCount: number;
  faultRate: number;
  utilizationRate: number;
  avgSpeed: number;
  totalDistance: number;
  dailyStats: DailyStat[];
}

export interface DailyStat {
  date: string;
  runTime: number;
  taskCount: number;
  faultCount: number;
  utilizationRate: number;
}

export interface TrajectoryRecord {
  id: string;
  agvId: string;
  agvName: string;
  points: TrajectoryPoint[];
  startTime: number;
  endTime: number;
  distance: number;
  avgSpeed: number;
  maxSpeed: number;
  events: TrajectoryEvent[];
}

export interface TrajectoryEvent {
  timestamp: number;
  type: 'start' | 'stop' | 'turn' | 'pickup' | 'delivery' | 'fault' | 'obstacle' | 'low_battery';
  position: Position3D;
  description: string;
}

export interface ReplayState {
  isPlaying: boolean;
  speed: number;
  currentTime: number;
  startTime: number;
  endTime: number;
  selectedRecordId: string | null;
}
