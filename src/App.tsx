import React, { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Dashboard } from '@/pages/Dashboard';
import { useSimulation } from '@/hooks/useSimulation';
import { DispatchPanel } from '@/components/panels/DispatchPanel';
import { AnalyticsPanel } from '@/components/panels/AnalyticsPanel';
import { ReplayPanel } from '@/components/panels/ReplayPanel';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  useSimulation();

  return (
    <div className="h-screen w-screen flex flex-col bg-dark-800 overflow-hidden">
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
        
        <main className="flex-1 lg:ml-64 overflow-hidden">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'dispatch' && (
            <div className="h-full flex">
              <div className="w-80 border-r border-dark-500/50">
                <DispatchPanel />
              </div>
              <div className="flex-1">
                <Dashboard />
              </div>
            </div>
          )}
          {activeTab === 'analytics' && <AnalyticsPanel />}
          {activeTab === 'history' && <ReplayPanel />}
        </main>
      </div>
    </div>
  );
}

export default App;
