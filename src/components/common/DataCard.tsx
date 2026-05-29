import React from 'react';
import { LucideIcon } from 'lucide-react';

interface DataCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: string;
  subtitle?: string;
}

export const DataCard: React.FC<DataCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  color = '#165DFF',
  subtitle,
}) => {
  return (
    <div className="data-card relative overflow-hidden">
      <div
        className="absolute top-0 right-0 w-20 h-20 opacity-10 rounded-full -translate-y-1/2 translate-x-1/2"
        style={{ backgroundColor: color }}
      />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-white/60">{title}</span>
          {Icon && (
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${color}20` }}
            >
              <Icon size={18} style={{ color }} />
            </div>
          )}
        </div>
        
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold font-display" style={{ color }}>
            {value}
          </span>
          {trend && (
            <span
              className={`text-xs font-medium ${trend.isPositive ? 'text-success' : 'text-danger'}`}
            >
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </span>
          )}
        </div>
        
        {subtitle && (
          <p className="text-xs text-white/40 mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
};
