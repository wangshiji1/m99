import React from 'react';
import { LayoutDashboard, Truck, BarChart3, History, X } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const menuItems = [
  { id: 'dashboard', label: '监控大屏', icon: LayoutDashboard },
  { id: 'dispatch', label: '调度中心', icon: Truck },
  { id: 'analytics', label: '统计分析', icon: BarChart3 },
  { id: 'history', label: '历史回放', icon: History },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, activeTab, onTabChange }) => {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <aside
        className={`fixed left-0 top-14 h-[calc(100vh-3.5rem)] w-64 bg-dark-700/95 backdrop-blur-md border-r border-dark-500/50 z-50 transform transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 flex items-center justify-between lg:hidden">
          <span className="text-sm font-medium text-white">导航菜单</span>
          <button
            onClick={onClose}
            className="p-1 hover:bg-dark-600 rounded"
          >
            <X size={18} className="text-white/70" />
          </button>
        </div>
        
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-500 text-white shadow-glow'
                    : 'text-white/70 hover:bg-dark-600 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
        
        <div className="absolute bottom-4 left-4 right-4">
          <div className="p-4 bg-dark-600/50 rounded-lg border border-dark-500/30">
            <p className="text-xs text-white/50 mb-2">系统状态</p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-sm text-white/80">IoT 服务已连接</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
