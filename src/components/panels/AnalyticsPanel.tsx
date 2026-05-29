import React, { useEffect, useRef } from 'react';
import { BarChart3, Clock, AlertTriangle, Activity, TrendingUp, Truck } from 'lucide-react';
import { useAGVStore } from '@/store/useAGVStore';
import { useAlarmStore } from '@/store/useAlarmStore';
import { useTaskStore } from '@/store/useTaskStore';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { statisticsService } from '@/services/analytics/StatisticsService';
import { formatDuration } from '@/utils/format';
import type { AGVStatistics } from '@/types';

export const AnalyticsPanel: React.FC = () => {
  const agvList = useAGVStore(state => state.agvList);
  const alarms = useAlarmStore(state => state.alarmList);
  const taskList = useTaskStore(state => state.taskList);
  const { statisticsList, setAGVStatistics } = useAnalyticsStore();
  const chartRef = useRef<HTMLCanvasElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const stats = agvList.map(agv =>
      statisticsService.generateAGVStatistics(agv, taskList, alarms)
    );
    setAGVStatistics(stats);
  }, [agvList, taskList, alarms, setAGVStatistics]);

  useEffect(() => {
    if (!chartRef.current || statisticsList.length === 0) return;
    const canvas = chartRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 30, right: 20, bottom: 40, left: 50 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    const maxVal = Math.max(...statisticsList.map(s => s.utilizationRate), 100);
    const barWidth = chartW / statisticsList.length * 0.6;
    const gap = chartW / statisticsList.length * 0.4;

    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = '11px Inter';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(maxVal - (maxVal / 4) * i)}%`, padding.left - 8, y + 4);
    }

    statisticsList.forEach((stat, i) => {
      const x = padding.left + i * (barWidth + gap) + gap / 2;
      const barH = (stat.utilizationRate / maxVal) * chartH;
      const y = padding.top + chartH - barH;

      const gradient = ctx.createLinearGradient(x, y, x, padding.top + chartH);
      gradient.addColorStop(0, '#165DFF');
      gradient.addColorStop(1, 'rgba(22,93,255,0.2)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barH, [4, 4, 0, 0]);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(stat.agvName.replace('AGV-', '#'), x + barWidth / 2, padding.top + chartH + 16);

      ctx.fillStyle = '#165DFF';
      ctx.font = '10px Rajdhani';
      ctx.fillText(`${stat.utilizationRate.toFixed(1)}%`, x + barWidth / 2, y - 6);
    });

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('AGV 利用率统计', width / 2, 16);
  }, [statisticsList]);

  const fleetStats = statisticsService.generateFleetStatistics(agvList, taskList, alarms);

  const getFaultRateColor = (rate: number) => {
    if (rate <= 2) return '#0FC6C2';
    if (rate <= 5) return '#FF7D00';
    return '#F53F3F';
  };

  const getUtilColor = (rate: number) => {
    if (rate >= 70) return '#0FC6C2';
    if (rate >= 40) return '#165DFF';
    return '#FF7D00';
  };

  return (
    <div className="h-full flex flex-col gap-4 p-4 overflow-auto">
      <div className="grid grid-cols-3 gap-3">
        <div className="panel p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={14} className="text-primary-400" />
            <span className="text-xs text-white/50">平均利用率</span>
          </div>
          <p className="text-xl font-bold font-display" style={{ color: getUtilColor(fleetStats.avgUtilization) }}>
            {fleetStats.avgUtilization.toFixed(1)}%
          </p>
        </div>

        <div className="panel p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={14} className="text-warning" />
            <span className="text-xs text-white/50">平均故障率</span>
          </div>
          <p className="text-xl font-bold font-display" style={{ color: getFaultRateColor(fleetStats.avgFaultRate) }}>
            {fleetStats.avgFaultRate.toFixed(1)}%
          </p>
        </div>

        <div className="panel p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={14} className="text-success" />
            <span className="text-xs text-white/50">完成率</span>
          </div>
          <p className="text-xl font-bold font-display text-success">
            {fleetStats.completedRate.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="panel flex-1">
        <div className="panel-header flex items-center gap-2">
          <BarChart3 size={18} className="text-primary-400" />
          <span>AGV 利用率</span>
        </div>
        <div className="panel-body">
          <canvas
            ref={chartRef}
            className="w-full"
            style={{ height: '200px' }}
          />
        </div>
      </div>

      <div className="panel flex-1">
        <div className="panel-header flex items-center gap-2">
          <Truck size={18} className="text-success" />
          <span>车辆详情</span>
        </div>
        <div className="panel-body space-y-2">
          {statisticsList.map(stat => (
            <div key={stat.agvId} className="flex items-center justify-between p-2 bg-dark-600/50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-white">{stat.agvName}</span>
                <div className="flex items-center gap-1 text-xs text-white/40">
                  <Clock size={12} />
                  <span>{formatDuration(stat.totalRunTime)}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="text-center">
                  <p className="text-white/40">任务</p>
                  <p className="font-medium text-white">{stat.completedTaskCount}/{stat.taskCount}</p>
                </div>
                <div className="text-center">
                  <p className="text-white/40">故障</p>
                  <p className="font-medium" style={{ color: getFaultRateColor(stat.faultRate) }}>{stat.faultCount}</p>
                </div>
                <div className="text-center">
                  <p className="text-white/40">利用率</p>
                  <p className="font-medium" style={{ color: getUtilColor(stat.utilizationRate) }}>
                    {stat.utilizationRate.toFixed(1)}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-white/40">里程</p>
                  <p className="font-medium text-white">{stat.totalDistance}m</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
