import React from 'react';
import { AlertTriangle, Check, Clock } from 'lucide-react';
import { useAlarmStore } from '@/store/useAlarmStore';
import { ALARM_LEVEL_COLORS, ALARM_LEVEL_LABELS } from '@/utils/constants';
import { formatTime } from '@/utils/format';

export const AlarmPanel: React.FC = () => {
  const alarms = useAlarmStore(state => state.activeAlarms);
  const acknowledgeAlarm = useAlarmStore(state => state.acknowledgeAlarm);

  return (
    <div className="panel h-full flex flex-col">
      <div className="panel-header flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} className="text-warning" />
          <span>实时告警</span>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full ${
          alarms.length > 0 ? 'bg-danger/20 text-danger' : 'bg-success/20 text-success'
        }`}>
          {alarms.length} 条
        </span>
      </div>
      
      <div className="panel-body flex-1 overflow-y-auto scrollbar-thin space-y-2">
        {alarms.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-white/40">
            <Check size={32} className="mb-2 text-success/50" />
            <span className="text-sm">暂无告警</span>
          </div>
        ) : (
          alarms.slice(0, 8).map(alarm => {
            const color = ALARM_LEVEL_COLORS[alarm.level];
            const levelLabel = ALARM_LEVEL_LABELS[alarm.level];
            
            return (
              <div
                key={alarm.id}
                className="p-3 bg-dark-600/30 rounded-lg border-l-2 transition-all hover:bg-dark-600/50"
                style={{ borderLeftColor: color }}
              >
                <div className="flex items-start justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs px-2 py-0.5 rounded"
                      style={{ backgroundColor: `${color}20`, color }}
                    >
                      {levelLabel}
                    </span>
                    <span className="text-xs text-white/50">{alarm.agvId.toUpperCase()}</span>
                  </div>
                  <button
                    onClick={() => acknowledgeAlarm(alarm.id)}
                    className="p-1 hover:bg-dark-500 rounded transition-colors"
                    title="确认告警"
                  >
                    <Check size={12} className="text-white/50" />
                  </button>
                </div>
                <p className="text-sm text-white/80 mb-1">{alarm.message}</p>
                <div className="flex items-center gap-1 text-xs text-white/40">
                  <Clock size={10} />
                  <span>{formatTime(alarm.timestamp)}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
