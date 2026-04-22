import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  LineChart, 
  Settings,
  HelpCircle
} from 'lucide-react';
import { cn } from '../lib/utils';

export function Sidebar({ 
  currentTab, 
  setCurrentTab 
}: { 
  currentTab: string; 
  setCurrentTab: (tab: string) => void;
}) {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'journal', label: 'Journal', icon: BookOpen },
    { id: 'analytics', label: 'Analytics', icon: LineChart },
    { id: 'guide', label: 'Metrics Guide', icon: HelpCircle },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col pt-6 font-sans">
      <div className="px-6 mb-8">
        <h1 className="text-xl font-bold tracking-tight text-emerald-400">Trading Journal Pro</h1>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={cn(
                "flex items-center w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive 
                  ? "bg-slate-800 text-emerald-400" 
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon className="w-5 h-5 mr-3 shrink-0" />
              {tab.label}
            </button>
          )
        })}
      </nav>
      
      <div className="p-4 mt-auto">
        <div className="bg-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-400 mb-2">Developed for professional analysis based on industry-standard concepts.</p>
        </div>
      </div>
    </aside>
  );
}
