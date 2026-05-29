import React, { useState } from 'react';
import { WarehouseScene } from '@/components/scene3d/WarehouseScene';
import { AGVListPanel } from '@/components/panels/AGVListPanel';
import { StatsPanel } from '@/components/panels/StatsPanel';
import { AlarmPanel } from '@/components/panels/AlarmPanel';
import { TaskPanel } from '@/components/panels/TaskPanel';
import { useAGVStore } from '@/store/useAGVStore';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Battery, Zap, Thermometer, Package, X } from 'lucide-react';
import { formatBattery, formatSpeed, formatTemperature, formatWeight } from '@/utils/format';

export const Dashboard: React.FC = () => {
  const selectedAGV = useAGVStore(state => state.selectedAGV);
  const agvs = useAGVStore(state => state.agvs);
  const selectAGV = useAGVStore(state => state.selectAGV);
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false);
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false);

  const selectedAGVData = selectedAGV ? agvs.get(selectedAGV) : null;

  return (
    <div className="flex-1 flex relative overflow-hidden">
      <div
        className={`h-full transition-all duration-300 flex flex-col ${
          leftPanelCollapsed ? 'w-0 opacity-0' : 'w-72 opacity-100'
        }`}
      >
        <div className="p-4 h-full">
          <AGVListPanel
            selectedAGV={selectedAGV}
            onSelectAGV={selectAGV}
          />
        </div>
      </div>

      <button
        onClick={() => setLeftPanelCollapsed(!leftPanelCollapsed)}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-dark-700/90 p-2 rounded-r-lg border border-l-0 border-dark-500/50 hover:bg-dark-600 transition-all"
        style={{ left: leftPanelCollapsed ? 0 : '18rem' }}
      >
        <span className="text-white/70 text-xs">
          {leftPanelCollapsed ? '→' : '←'}
        </span>
      </button>

      <div className="flex-1 relative">
        <WarehouseScene onAGVClick={selectAGV} />

        {selectedAGVData && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 w-80">
            <div className="panel">
              <div className="panel-header flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-white">{selectedAGVData.name}</span>
                  <StatusBadge status={selectedAGVData.status} size="sm" />
                </div>
                <button
                  onClick={() => selectAGV(null)}
                  className="p-1 hover:bg-dark-500 rounded transition-colors"
                >
                  <X size={16} className="text-white/50" />
                </button>
              </div>
              <div className="panel-body">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Battery size={16} className={selectedAGVData.battery < 30 ? 'text-danger' : 'text-white/50'} />
                    <div>
                      <p className="text-xs text-white/50">电量</p>
                      <p className={`font-medium ${selectedAGVData.battery < 30 ? 'text-danger' : 'text-white'}`}>
                        {formatBattery(selectedAGVData.battery)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Zap size={16} className="text-white/50" />
                    <div>
                      <p className="text-xs text-white/50">速度</p>
                      <p className="font-medium text-white">{formatSpeed(selectedAGVData.speed)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Thermometer size={16} className="text-white/50" />
                    <div>
                      <p className="text-xs text-white/50">温度</p>
                      <p className="font-medium text-white">{formatTemperature(selectedAGVData.temperature)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Package size={16} className="text-white/50" />
                    <div>
                      <p className="text-xs text-white/50">载货</p>
                      <p className="font-medium text-white">
                        {selectedAGVData.cargo.hasCargo ? formatWeight(selectedAGVData.cargo.weight) : '空载'}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-white/50">电量状态</span>
                    <span className="text-xs text-white/70">{formatBattery(selectedAGVData.battery)}</span>
                  </div>
                  <div className="h-2 bg-dark-500 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${selectedAGVData.battery}%`,
                        backgroundColor: selectedAGVData.battery < 30 ? '#F53F3F' : '#0FC6C2',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="flex gap-4">
            <div className="flex-1">
              <TaskPanel />
            </div>
            <div className="w-80">
              <AlarmPanel />
            </div>
          </div>
        </div>
      </div>

      <div
        className={`h-full transition-all duration-300 ${
          rightPanelCollapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-80 opacity-100'
        }`}
      >
        <div className="p-4 h-full flex flex-col gap-4">
          <StatsPanel />
        </div>
      </div>

      <button
        onClick={() => setRightPanelCollapsed(!rightPanelCollapsed)}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-dark-700/90 p-2 rounded-l-lg border border-r-0 border-dark-500/50 hover:bg-dark-600 transition-all"
        style={{ right: rightPanelCollapsed ? 0 : '20rem' }}
      >
        <span className="text-white/70 text-xs">
          {rightPanelCollapsed ? '←' : '→'}
        </span>
      </button>
    </div>
  );
};
