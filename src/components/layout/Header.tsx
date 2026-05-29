import React from 'react';
import { Bot, Bell, Settings, User, Menu } from 'lucide-react';

interface HeaderProps {
  onMenuClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  return (
    <header className="h-14 bg-dark-700/90 backdrop-blur-md border-b border-dark-500/50 flex items-center justify-between px-6 z-50">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-dark-600 rounded-lg transition-colors"
        >
          <Menu size={20} className="text-white/70" />
        </button>
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-500 flex items-center justify-center shadow-glow">
            <Bot size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display text-white">AGV 数字孪生平台</h1>
            <p className="text-xs text-white/50">智能仓储调度系统</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button className="relative p-2 hover:bg-dark-600 rounded-lg transition-colors">
          <Bell size={20} className="text-white/70" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full animate-pulse" />
        </button>
        
        <button className="p-2 hover:bg-dark-600 rounded-lg transition-colors">
          <Settings size={20} className="text-white/70" />
        </button>
        
        <div className="h-6 w-px bg-dark-500 mx-2" />
        
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary-500/30 flex items-center justify-center">
            <User size={16} className="text-primary-400" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white">管理员</p>
            <p className="text-xs text-white/50">admin@agv.com</p>
          </div>
        </div>
      </div>
    </header>
  );
};
