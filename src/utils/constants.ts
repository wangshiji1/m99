import { AGVStatus, AlarmLevel, TaskPriority, TaskStatus, WorkPointStatus, WorkPointType } from '@/types';

export const STATUS_COLORS: Record<AGVStatus, string> = {
  idle: '#0FC6C2',
  running: '#165DFF',
  loading: '#FF7D00',
  error: '#F53F3F',
  charging: '#722ED1',
};

export const STATUS_LABELS: Record<AGVStatus, string> = {
  idle: '空闲',
  running: '运行中',
  loading: '装卸中',
  error: '故障',
  charging: '充电中',
};

export const TASK_STATUS_COLORS: Record<TaskStatus, string> = {
  pending: '#86909C',
  assigned: '#165DFF',
  executing: '#FF7D00',
  completed: '#0FC6C2',
  failed: '#F53F3F',
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  pending: '待分配',
  assigned: '已分配',
  executing: '执行中',
  completed: '已完成',
  failed: '已失败',
};

export const TASK_PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: '#86909C',
  medium: '#FF7D00',
  high: '#F53F3F',
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: '低',
  medium: '中',
  high: '高',
};

export const WORK_POINT_TYPE_COLORS: Record<WorkPointType, string> = {
  storage: '#165DFF',
  loading: '#FF7D00',
  unloading: '#0FC6C2',
  charging: '#722ED1',
};

export const WORK_POINT_STATUS_LABELS: Record<WorkPointStatus, string> = {
  available: '可用',
  occupied: '占用',
  maintenance: '维护中',
};

export const ALARM_LEVEL_COLORS: Record<AlarmLevel, string> = {
  info: '#165DFF',
  warning: '#FF7D00',
  error: '#F53F3F',
  critical: '#F53F3F',
};

export const ALARM_LEVEL_LABELS: Record<AlarmLevel, string> = {
  info: '信息',
  warning: '警告',
  error: '错误',
  critical: '严重',
};

export const WAREHOUSE_CONFIG = {
  width: 80,
  height: 60,
  gridSize: 2,
};

export const RACK_CONFIG = {
  width: 4,
  depth: 2,
  height: 6,
  levels: 4,
  slotsPerLevel: 4,
};

export const AGV_CONFIG = {
  size: {
    width: 1.5,
    length: 2,
    height: 0.8,
  },
  maxSpeed: 2,
  minBattery: 20,
};

export const SIMULATION_CONFIG = {
  updateInterval: 100,
  agvCount: 6,
  taskInterval: 8000,
};
