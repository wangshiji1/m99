import React from 'react';
import { ListTodo, Clock, Flag } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';
import { TASK_STATUS_COLORS, TASK_STATUS_LABELS, TASK_PRIORITY_LABELS, TASK_PRIORITY_COLORS } from '@/utils/constants';
import { formatTime } from '@/utils/format';

export const TaskPanel: React.FC = () => {
  const tasks = useTaskStore(state => state.taskList);
  const recentTasks = tasks.slice(0, 6);

  return (
    <div className="panel h-full flex flex-col">
      <div className="panel-header flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListTodo size={16} className="text-primary-400" />
          <span>任务列表</span>
        </div>
        <span className="text-xs text-white/50">{tasks.length} 个</span>
      </div>
      
      <div className="panel-body flex-1 overflow-y-auto scrollbar-thin space-y-2">
        {recentTasks.map(task => {
          const statusColor = TASK_STATUS_COLORS[task.status];
          const statusLabel = TASK_STATUS_LABELS[task.status];
          const priorityColor = TASK_PRIORITY_COLORS[task.priority];
          const priorityLabel = TASK_PRIORITY_LABELS[task.priority];
          
          return (
            <div
              key={task.id}
              className="p-3 bg-dark-600/30 rounded-lg hover:bg-dark-600/50 transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-white text-sm">{task.name}</span>
                <span
                  className="text-xs px-2 py-0.5 rounded"
                  style={{ backgroundColor: `${statusColor}20`, color: statusColor }}
                >
                  {statusLabel}
                </span>
              </div>
              
              <div className="h-1.5 bg-dark-500 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${task.progress}%`,
                    backgroundColor: statusColor,
                  }}
                />
              </div>
              
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-white/50">
                    <Flag size={10} style={{ color: priorityColor }} />
                    {priorityLabel}
                  </span>
                  <span className="text-white/50">
                    {task.agvId ? task.agvId.toUpperCase() : '未分配'}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-white/40">
                  <Clock size={10} />
                  <span>{formatTime(task.createdAt)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
