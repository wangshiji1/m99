import React, { useEffect, useRef, useCallback, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Clock, AlertTriangle, MapPin, FastForward } from 'lucide-react';
import { useAGVStore } from '@/store/useAGVStore';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { formatTime, formatDuration } from '@/utils/format';
import type { TrajectoryRecord, TrajectoryEvent } from '@/types';

const EVENT_ICONS: Record<TrajectoryEvent['type'], string> = {
  start: '🟢',
  stop: '🔴',
  turn: '↪',
  pickup: '📦',
  delivery: '✅',
  fault: '⚠️',
  obstacle: '🚧',
  low_battery: '🔋',
};

const EVENT_COLORS: Record<TrajectoryEvent['type'], string> = {
  start: '#0FC6C2',
  stop: '#F53F3F',
  turn: '#165DFF',
  pickup: '#FF7D00',
  delivery: '#0FC6C2',
  fault: '#F53F3F',
  obstacle: '#FF7D00',
  low_battery: '#722ED1',
};

export const ReplayPanel: React.FC = () => {
  const agvList = useAGVStore(state => state.agvList);
  const { trajectoryRecords, replayState, setReplayState, generateMockRecords } = useAnalyticsStore();
  const [selectedRecord, setSelectedRecord] = useState<TrajectoryRecord | null>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || trajectoryRecords.length > 0) return;
    initialized.current = true;
    const agvNames = new Map<string, string>();
    agvList.forEach(a => agvNames.set(a.id, a.name));
    generateMockRecords(agvNames);
  }, [agvList, trajectoryRecords.length, generateMockRecords]);

  const handleSelectRecord = useCallback((record: TrajectoryRecord) => {
    setSelectedRecord(record);
    setReplayState({
      selectedRecordId: record.id,
      currentTime: record.startTime,
      startTime: record.startTime,
      endTime: record.endTime,
      isPlaying: false,
      speed: 1,
    });
  }, [setReplayState]);

  const handlePlay = useCallback(() => {
    setReplayState({ isPlaying: !replayState.isPlaying });
  }, [replayState.isPlaying, setReplayState]);

  const handleSpeedChange = useCallback(() => {
    const speeds = [0.5, 1, 2, 4, 8];
    const currentIdx = speeds.indexOf(replayState.speed);
    const nextSpeed = speeds[(currentIdx + 1) % speeds.length];
    setReplayState({ speed: nextSpeed });
  }, [replayState.speed, setReplayState]);

  const handleTimelineClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedRecord || !timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const time = selectedRecord.startTime + ratio * (selectedRecord.endTime - selectedRecord.startTime);
    setReplayState({ currentTime: time });
  }, [selectedRecord, setReplayState]);

  const handleSkipBack = useCallback(() => {
    if (!selectedRecord) return;
    setReplayState({ currentTime: selectedRecord.startTime, isPlaying: false });
  }, [selectedRecord, setReplayState]);

  const handleSkipForward = useCallback(() => {
    if (!selectedRecord) return;
    setReplayState({ currentTime: selectedRecord.endTime, isPlaying: false });
  }, [selectedRecord, setReplayState]);

  const progress = selectedRecord
    ? ((replayState.currentTime - selectedRecord.startTime) / (selectedRecord.endTime - selectedRecord.startTime)) * 100
    : 0;

  return (
    <div className="h-full flex gap-4 p-4">
      <div className="w-72 flex flex-col gap-4">
        <div className="panel flex-1 overflow-auto">
          <div className="panel-header flex items-center gap-2">
            <Clock size={18} className="text-primary-400" />
            <span>历史轨迹</span>
          </div>
          <div className="panel-body space-y-2">
            {trajectoryRecords.length === 0 ? (
              <p className="text-xs text-white/30 text-center py-4">暂无记录</p>
            ) : (
              trajectoryRecords.slice(0, 20).map(record => (
                <div
                  key={record.id}
                  onClick={() => handleSelectRecord(record)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    replayState.selectedRecordId === record.id
                      ? 'border-primary-500 bg-primary-500/10'
                      : 'border-dark-400 bg-dark-600/50 hover:border-dark-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-white">{record.agvName}</span>
                    <span className="text-xs text-white/40">{formatDuration(record.endTime - record.startTime)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-white/50">
                    <span>{formatTime(record.startTime)}</span>
                    <span>{record.distance}m</span>
                  </div>
                  {record.events.length > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      {record.events.filter(e => e.type === 'fault' || e.type === 'obstacle').length > 0 && (
                        <span className="text-xs text-danger flex items-center gap-1">
                          <AlertTriangle size={10} />
                          {record.events.filter(e => e.type === 'fault' || e.type === 'obstacle').length} 异常
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-4">
        {selectedRecord ? (
          <>
            <div className="panel flex-1 flex flex-col">
              <div className="panel-header flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MapPin size={18} className="text-success" />
                  <span>{selectedRecord.agvName} - 轨迹回放</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-white/50">
                  <span>距离: {selectedRecord.distance}m</span>
                  <span>均速: {selectedRecord.avgSpeed}m/s</span>
                  <span>最高: {selectedRecord.maxSpeed}m/s</span>
                </div>
              </div>
              <div className="panel-body flex-1 flex flex-col justify-end">
                <div className="space-y-2 max-h-60 overflow-auto">
                  {selectedRecord.events
                    .filter(e => e.type === 'fault' || e.type === 'obstacle' || e.type === 'low_battery' || e.type === 'pickup' || e.type === 'delivery')
                    .map((event, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 bg-dark-600/50 rounded-lg text-xs">
                        <span>{EVENT_ICONS[event.type]}</span>
                        <span style={{ color: EVENT_COLORS[event.type] }}>{event.description}</span>
                        <span className="text-white/40 ml-auto">{formatTime(event.timestamp)}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-body">
                <div className="flex items-center gap-4 mb-3">
                  <button onClick={handleSkipBack} className="p-2 hover:bg-dark-500 rounded-lg transition-colors">
                    <SkipBack size={18} className="text-white/70" />
                  </button>
                  <button
                    onClick={handlePlay}
                    className="p-3 bg-primary-500 hover:bg-primary-600 rounded-full transition-colors"
                  >
                    {replayState.isPlaying ? (
                      <Pause size={20} className="text-white" />
                    ) : (
                      <Play size={20} className="text-white" />
                    )}
                  </button>
                  <button onClick={handleSkipForward} className="p-2 hover:bg-dark-500 rounded-lg transition-colors">
                    <SkipForward size={18} className="text-white/70" />
                  </button>
                  <button
                    onClick={handleSpeedChange}
                    className="px-3 py-1.5 bg-dark-600 hover:bg-dark-500 rounded-lg text-sm text-white/70 transition-colors flex items-center gap-1"
                  >
                    <FastForward size={14} />
                    {replayState.speed}x
                  </button>
                  <span className="text-sm text-white/50 font-mono">
                    {formatTime(replayState.currentTime)} / {formatTime(selectedRecord.endTime)}
                  </span>
                </div>

                <div
                  ref={timelineRef}
                  onClick={handleTimelineClick}
                  className="h-8 bg-dark-600 rounded-lg cursor-pointer relative overflow-hidden"
                >
                  <div
                    className="h-full bg-primary-500/30 rounded-lg transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                  <div
                    className="absolute top-0 h-full w-0.5 bg-primary-400 transition-all duration-100"
                    style={{ left: `${progress}%` }}
                  />
                  {selectedRecord.events.map((event, i) => {
                    const eventProgress = ((event.timestamp - selectedRecord.startTime) / (selectedRecord.endTime - selectedRecord.startTime)) * 100;
                    return (
                      <div
                        key={i}
                        className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full"
                        style={{
                          left: `${eventProgress}%`,
                          backgroundColor: EVENT_COLORS[event.type],
                        }}
                        title={`${event.description} @ ${formatTime(event.timestamp)}`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="panel flex-1 flex items-center justify-center">
            <div className="text-center">
              <Clock size={48} className="text-white/10 mx-auto mb-4" />
              <p className="text-white/40">选择一条历史轨迹开始回放</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
