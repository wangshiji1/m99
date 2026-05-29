import type { AGVStatistics, DailyStat, AGV, Task, Alarm } from '@/types';

export class StatisticsService {
  generateAGVStatistics(agv: AGV, tasks: Task[], alarms: Alarm[]): AGVStatistics {
    const agvTasks = tasks.filter(t => t.agvId === agv.id);
    const agvAlarms = alarms.filter(a => a.agvId === agv.id);
    const completedTasks = agvTasks.filter(t => t.status === 'completed');
    const failedTasks = agvTasks.filter(t => t.status === 'failed');
    const faultAlarms = agvAlarms.filter(a => a.level === 'error' || a.level === 'critical');

    const totalRunTime = this.estimateRunTime(agvTasks);
    const totalIdleTime = Math.max(0, 8 * 3600 * 1000 - totalRunTime);
    const totalChargingTime = this.estimateChargingTime(agv.battery);
    const totalDistance = this.estimateDistance(agvTasks);
    const avgSpeed = totalRunTime > 0 ? totalDistance / (totalRunTime / 3600000) : 0;

    const utilizationRate = totalRunTime / (8 * 3600 * 1000) * 100;
    const faultRate = agvTasks.length > 0 ? (faultAlarms.length / agvTasks.length) * 100 : 0;

    return {
      agvId: agv.id,
      agvName: agv.name,
      totalRunTime,
      totalIdleTime,
      totalChargingTime,
      taskCount: agvTasks.length,
      completedTaskCount: completedTasks.length,
      failedTaskCount: failedTasks.length,
      faultCount: faultAlarms.length,
      faultRate: Math.round(faultRate * 100) / 100,
      utilizationRate: Math.round(utilizationRate * 100) / 100,
      avgSpeed: Math.round(avgSpeed * 100) / 100,
      totalDistance: Math.round(totalDistance * 100) / 100,
      dailyStats: this.generateDailyStats(agv.id, tasks, alarms),
    };
  }

  private estimateRunTime(tasks: Task[]): number {
    let total = 0;
    tasks.forEach(task => {
      if (task.startedAt) {
        const end = task.completedAt || Date.now();
        total += end - task.startedAt;
      }
    });
    return total;
  }

  private estimateChargingTime(battery: number): number {
    const chargeCycles = Math.max(0, Math.ceil((100 - battery) / 30));
    return chargeCycles * 45 * 60 * 1000;
  }

  private estimateDistance(tasks: Task[]): number {
    let total = 0;
    tasks.forEach(task => {
      if (task.status === 'completed' || task.status === 'executing') {
        total += 20 + Math.random() * 40;
      }
    });
    return total;
  }

  private generateDailyStats(agvId: string, tasks: Task[], alarms: Alarm[]): DailyStat[] {
    const stats: DailyStat[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayTasks = tasks.filter(t => {
        const taskDate = new Date(t.createdAt).toISOString().split('T')[0];
        return taskDate === dateStr && t.agvId === agvId;
      });

      const runTime = (4 + Math.random() * 4) * 3600 * 1000;
      const dayFaults = Math.floor(Math.random() * 3);
      const dayUtil = (runTime / (8 * 3600 * 1000)) * 100;

      stats.push({
        date: dateStr,
        runTime,
        taskCount: dayTasks.length || Math.floor(3 + Math.random() * 8),
        faultCount: dayFaults,
        utilizationRate: Math.round(dayUtil * 100) / 100,
      });
    }
    return stats;
  }

  generateFleetStatistics(agvs: AGV[], tasks: Task[], alarms: Alarm[]): {
    avgUtilization: number;
    avgFaultRate: number;
    totalTasks: number;
    completedRate: number;
    avgDistance: number;
    peakHour: number;
  } {
    const totalAGVs = agvs.length;
    const runningAGVs = agvs.filter(a => a.status === 'running').length;
    const avgUtilization = totalAGVs > 0 ? (runningAGVs / totalAGVs) * 100 : 0;

    const faultAlarms = alarms.filter(a => a.level === 'error' || a.level === 'critical');
    const avgFaultRate = totalAGVs > 0 ? (faultAlarms.length / totalAGVs) : 0;

    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const completedRate = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

    return {
      avgUtilization: Math.round(avgUtilization * 100) / 100,
      avgFaultRate: Math.round(avgFaultRate * 100) / 100,
      totalTasks: tasks.length,
      completedRate: Math.round(completedRate * 100) / 100,
      avgDistance: Math.round((50 + Math.random() * 100) * 100) / 100,
      peakHour: 10 + Math.floor(Math.random() * 4),
    };
  }
}

export const statisticsService = new StatisticsService();
