import React from 'react';
import { LayoutDashboard, BookOpen, Brain, Briefcase, Settings as SettingsIcon, LogOut, CheckSquare, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAppStore } from '../lib/store';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'journal', label: 'Trade Journal', icon: BookOpen },
  { id: 'tradeplan', label: 'Trade Plan', icon: CheckSquare },
  { id: 'ai', label: 'AI Risk Manager', icon: Brain },
  { id: 'propfirm', label: 'Prop Firm', icon: Briefcase },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen }: SidebarProps) {
  const { theme, setTheme } = useAppStore();

  return (
    <div className={cn(
      "w-64 flex-shrink-0 border-r border-surface-border bg-surface flex flex-col h-screen absolute md:relative z-30 transition-transform duration-300 md:translate-x-0",
      mobileOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="p-6 border-b border-surface-border flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tighter flex items-center gap-2">
            <div className="w-6 h-6 bg-accent rounded-sm"></div>
            AURON
          </h1>
          <p className="text-[10px] text-secondary font-mono mt-1">CFD & PROP MANAGEMENT</p>
        </div>
        {setMobileOpen && (
          <button className="md:hidden text-secondary" onClick={() => setMobileOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); if (setMobileOpen) setMobileOpen(false); }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors",
                isActive 
                  ? "bg-surface-hover text-primary" 
                  : "text-secondary hover:bg-surface-hover hover:text-primary"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="p-6 border-t border-surface-border">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-profit/20 rounded-full border border-profit/40 flex items-center justify-center">
            <div className="w-2 h-2 bg-profit rounded-full"></div>
          </div>
          <div className="text-left">
            <p className="text-xs text-primary font-medium">Broker Connected</p>
            <p className="text-[10px] text-secondary">IC Markets • Raw Spread</p>
          </div>
        </div>
        <div className="flex gap-2 p-1 bg-surface-hover rounded-lg">
          {(['light', 'dark', 'auron'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={cn(
                "flex-1 text-xs py-1.5 rounded-md font-medium uppercase tracking-wider transition-colors",
                theme === t ? "bg-surface shadow-sm text-primary border border-surface-border" : "text-secondary hover:text-primary"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
