import React from 'react';
import { Truck, Activity, CheckCircle, AlertTriangle, Clock, Gauge } from 'lucide-react';
import { DataCard } from '@/components/common/DataCard';
import { useSceneStore } from '@/store/useSceneStore';

export const StatsPanel: React.FC = () => {
  const stats = useSceneStore(state => state.stats);

  return (
    <div className="panel">
      <div className="panel-header">实时统计</div>
      <div className="panel-body">
        <div className="grid grid-cols-2 gap-3">
          <DataCard
            title="AGV 总数"
            value={stats.totalAGVs}
            icon={Truck}
            color="#165DFF"
            subtitle={`在线 ${stats.onlineAGVs} 台`}
          />
          
          <DataCard
            title="运行中"
            value={stats.runningAGVs}
            icon={Activity}
            color="#0FC6C2"
            subtitle={`空闲 ${stats.idleAGVs} 台`}
          />
          
          <DataCard
            title="任务总数"
            value={stats.totalTasks}
            icon={CheckCircle}
            color="#722ED1"
            subtitle={`完成 ${stats.completedTasks} 个`}
          />
          
          <DataCard
            title="活跃告警"
            value={stats.activeAlarms}
            icon={AlertTriangle}
            color={stats.activeAlarms > 0 ? '#F53F3F' : '#0FC6C2'}
            subtitle={`待处理 ${stats.activeAlarms} 条`}
          />
          
          <DataCard
            title="平均利用率"
            value={`${stats.avgUtilization.toFixed(1)}%`}
            icon={Gauge}
            color="#FF7D00"
            subtitle="今日均值"
          />
          
          <DataCard
            title="运行时长"
            value="12.5h"
            icon={Clock}
            color="#86909C"
            subtitle="今日累计"
          />
        </div>
      </div>
    </div>
  );
};
