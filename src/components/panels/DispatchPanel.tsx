import React, { useState, useCallback } from 'react';
import { Navigation, Route, Trash2, AlertTriangle, Clock, Zap } from 'lucide-react';
import { useAGVStore } from '@/store/useAGVStore';
import { usePathStore } from '@/store/usePathStore';
import { useSceneStore } from '@/store/useSceneStore';
import { pathPlanner } from '@/services/pathfinding/PathPlanner';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatTime, formatDuration } from '@/utils/format';
import type { Position3D, PlannedPath } from '@/types';

export const DispatchPanel: React.FC = () => {
  const agvList = useAGVStore(state => state.agvList);
  const workPoints = useSceneStore(state => state.workPoints);
  const { plannedPaths, addPath, removePath, activePathId, setActivePath } = usePathStore();
  const [selectedAGV, setSelectedAGV] = useState<string>('');
  const [startPoint, setStartPoint] = useState<string>('');
  const [endPoint, setEndPoint] = useState<string>('');
  const [isPlanning, setIsPlanning] = useState(false);
  const [congestionWarning, setCongestionWarning] = useState<string | null>(null);

  const handlePlanPath = useCallback(() => {
    if (!selectedAGV || !startPoint || !endPoint) return;

    setIsPlanning(true);
    setCongestionWarning(null);

    const agv = agvList.find(a => a.id === selectedAGV);
    const startWP = workPoints.find(p => p.id === startPoint);
    const endWP = workPoints.find(p => p.id === endPoint);
    if (!agv || !startWP || !endWP) {
      setIsPlanning(false);
      return;
    }

    pathPlanner.updateAGVPositions(agvList.filter(a => a.status === 'running'));

    const startPos: Position3D = startPoint === '__current__' ? agv.position : startWP.position;
    const path = pathPlanner.findPath(startPos, endWP.position, agv.id);

    if (path) {
      addPath(path);
      if (path.congestionLevel > 2) {
        setCongestionWarning(`路径拥堵指数 ${path.congestionLevel}，建议选择替代路线`);
      }
    }

    setIsPlanning(false);
  }, [selectedAGV, startPoint, endPoint, agvList, workPoints, addPath]);

  const getCongestionColor = (level: number) => {
    if (level <= 1) return '#0FC6C2';
    if (level <= 2) return '#FF7D00';
    return '#F53F3F';
  };

  return (
    <div className="h-full flex flex-col gap-4 p-4 overflow-auto">
      <div className="panel">
        <div className="panel-header flex items-center gap-2">
          <Navigation size={18} className="text-primary-400" />
          <span>路径规划</span>
        </div>
        <div className="panel-body space-y-4">
          <div>
            <label className="text-xs text-white/50 mb-1 block">选择 AGV</label>
            <select
              value={selectedAGV}
              onChange={e => setSelectedAGV(e.target.value)}
              className="w-full bg-dark-600 border border-dark-400 rounded-lg px-3 py-2 text-sm text-white focus:border-primary-500 focus:outline-none"
            >
              <option value="">-- 选择车辆 --</option>
              {agvList.filter(a => a.online && a.status !== 'error').map(agv => (
                <option key={agv.id} value={agv.id}>
                  {agv.name} ({agv.status === 'idle' ? '空闲' : agv.status === 'running' ? '运行中' : agv.status === 'charging' ? '充电中' : '装卸中'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-white/50 mb-1 block">起始点</label>
            <select
              value={startPoint}
              onChange={e => setStartPoint(e.target.value)}
              className="w-full bg-dark-600 border border-dark-400 rounded-lg px-3 py-2 text-sm text-white focus:border-primary-500 focus:outline-none"
            >
              <option value="">-- 选择起点 --</option>
              {selectedAGV && (
                <option value="__current__">当前位置</option>
              )}
              {workPoints.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-white/50 mb-1 block">目标点</label>
            <select
              value={endPoint}
              onChange={e => setEndPoint(e.target.value)}
              className="w-full bg-dark-600 border border-dark-400 rounded-lg px-3 py-2 text-sm text-white focus:border-primary-500 focus:outline-none"
            >
              <option value="">-- 选择终点 --</option>
              {workPoints.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {congestionWarning && (
            <div className="flex items-start gap-2 p-3 bg-warning/10 border border-warning/30 rounded-lg">
              <AlertTriangle size={16} className="text-warning mt-0.5 shrink-0" />
              <span className="text-xs text-warning">{congestionWarning}</span>
            </div>
          )}

          <button
            onClick={handlePlanPath}
            disabled={!selectedAGV || !startPoint || !endPoint || isPlanning}
            className="w-full py-2.5 bg-primary-500 hover:bg-primary-600 disabled:bg-dark-500 disabled:text-white/30 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <Route size={16} />
            {isPlanning ? '规划中...' : '规划最优路径'}
          </button>
        </div>
      </div>

      <div className="panel flex-1">
        <div className="panel-header flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Route size={18} className="text-success" />
            已规划路径 ({plannedPaths.length})
          </span>
          {plannedPaths.length > 0 && (
            <button onClick={() => { /* clearPaths */ }} className="text-xs text-white/40 hover:text-danger">
              清空
            </button>
          )}
        </div>
        <div className="panel-body space-y-3">
          {plannedPaths.length === 0 ? (
            <p className="text-xs text-white/30 text-center py-8">暂无规划路径</p>
          ) : (
            plannedPaths.map(path => {
              const agv = agvList.find(a => a.id === path.agvId);
              const destWP = workPoints.reduce((closest, wp) => {
                const dx = wp.position.x - path.points[path.points.length - 1].x;
                const dz = wp.position.z - path.points[path.points.length - 1].z;
                const d = Math.sqrt(dx * dx + dz * dz);
                return d < closest.dist ? { wp, dist: d } : closest;
              }, { wp: workPoints[0], dist: Infinity }).wp;

              return (
                <div
                  key={path.id}
                  onClick={() => setActivePath(activePathId === path.id ? null : path.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    activePathId === path.id
                      ? 'border-primary-500 bg-primary-500/10'
                      : 'border-dark-400 bg-dark-600/50 hover:border-dark-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {agv && <StatusBadge status={agv.status} size="sm" />}
                      <span className="text-sm font-medium text-white">{agv?.name || '未知'}</span>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); removePath(path.id); }}
                      className="p-1 hover:bg-dark-400 rounded transition-colors"
                    >
                      <Trash2 size={14} className="text-white/30 hover:text-danger" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="flex items-center gap-1 text-white/50">
                      <Route size={12} />
                      <span>{path.distance}m</span>
                    </div>
                    <div className="flex items-center gap-1 text-white/50">
                      <Clock size={12} />
                      <span>{formatDuration(path.estimatedTime * 1000)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Zap size={12} style={{ color: getCongestionColor(path.congestionLevel) }} />
                      <span style={{ color: getCongestionColor(path.congestionLevel) }}>
                        {path.congestionLevel <= 1 ? '畅通' : path.congestionLevel <= 2 ? '较忙' : '拥堵'}
                      </span>
                    </div>
                  </div>

                  {destWP && (
                    <div className="mt-2 text-xs text-white/40">
                      目标: {destWP.name}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
