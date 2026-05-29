import React from 'react';
import { Battery, Zap, Thermometer, Package } from 'lucide-react';
import { useAGVStore } from '@/store/useAGVStore';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatBattery, formatSpeed, formatTemperature, formatWeight } from '@/utils/format';

interface AGVListPanelProps {
  selectedAGV: string | null;
  onSelectAGV: (id: string | null) => void;
}

export const AGVListPanel: React.FC<AGVListPanelProps> = ({ selectedAGV, onSelectAGV }) => {
  const agvs = useAGVStore(state => state.agvList);

  return (
    <div className="panel h-full flex flex-col">
      <div className="panel-header flex items-center justify-between">
        <span>AGV 车辆列表</span>
        <span className="text-xs text-white/50">{agvs.length} 台</span>
      </div>
      
      <div className="panel-body flex-1 overflow-y-auto scrollbar-thin space-y-3">
        {agvs.map(agv => (
          <div
            key={agv.id}
            onClick={() => onSelectAGV(selectedAGV === agv.id ? null : agv.id)}
            className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${
              selectedAGV === agv.id
                ? 'bg-primary-500/20 border border-primary-500/50'
                : 'bg-dark-600/30 border border-transparent hover:bg-dark-600/50 hover:border-dark-500/50'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-white">{agv.name}</span>
              <StatusBadge status={agv.status} size="sm" />
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-white/60">
                <Battery size={12} className={agv.battery < 30 ? 'text-danger' : ''} />
                <span className={agv.battery < 30 ? 'text-danger' : ''}>
                  {formatBattery(agv.battery)}
                </span>
              </div>
              
              <div className="flex items-center gap-1.5 text-white/60">
                <Zap size={12} />
                <span>{formatSpeed(agv.speed)}</span>
              </div>
              
              <div className="flex items-center gap-1.5 text-white/60">
                <Thermometer size={12} />
                <span>{formatTemperature(agv.temperature)}</span>
              </div>
              
              <div className="flex items-center gap-1.5 text-white/60">
                <Package size={12} />
                <span>{agv.cargo.hasCargo ? formatWeight(agv.cargo.weight) : '空载'}</span>
              </div>
            </div>
            
            <div className="mt-2 h-1 bg-dark-500 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${agv.battery}%`,
                  backgroundColor: agv.battery < 30 ? '#F53F3F' : '#0FC6C2',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
