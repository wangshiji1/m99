import React from 'react';
import { STATUS_COLORS, STATUS_LABELS } from '@/utils/constants';
import type { AGVStatus } from '@/types';

interface StatusBadgeProps {
  status: AGVStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const color = STATUS_COLORS[status];
  const label = STATUS_LABELS[status];
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${sizeClasses[size]}`}
      style={{
        backgroundColor: `${color}20`,
        color: color,
        boxShadow: `0 0 8px ${color}40`,
      }}
    >
      <span
        className={`${size === 'sm' ? 'w-1.5 h-1.5' : size === 'md' ? 'w-2 h-2' : 'w-2.5 h-2.5'} rounded-full animate-pulse`}
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
};
