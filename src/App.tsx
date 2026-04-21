import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Journal } from './pages/Journal';
import { AIAssistant } from './pages/AIAssistant';
import { PropFirm } from './pages/PropFirm';
import { SettingsPage } from './pages/Settings';
import { TradePlanPage } from './pages/TradePlan';
import { AuthScreen } from './pages/AuthScreen';
import { useAppStore } from './lib/store';
import { Menu, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme } = useAppStore();

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'journal': return <Journal />;
      case 'ai': return <AIAssistant />;
      case 'propfirm': return <PropFirm />;
      case 'tradeplan': return <TradePlanPage />;
      case 'settings': return <SettingsPage />;
      default: return <Dashboard />;
    }
  };

  if (!isAuthenticated) {
    return <AuthScreen onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
      
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      <main className="flex-1 flex flex-col overflow-hidden w-full">
        <header className="h-16 border-b border-surface-border flex items-center justify-between px-4 md:px-8 bg-background shrink-0">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-primary" onClick={() => setMobileMenuOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden sm:flex gap-8">
              <div className="flex flex-col">
                <span className="text-[10px] text-secondary uppercase tracking-widest">Total Equity</span>
                <span className="text-sm md:text-lg font-mono text-primary">$142,504.32</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-secondary uppercase tracking-widest">Daily P/L</span>
                <span className="text-sm md:text-lg font-mono text-profit">+$2,110.15</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <div className="hidden md:flex bg-surface-hover px-3 py-1.5 rounded-md items-center gap-2">
              <span className="text-xs text-[var(--accent-glow)] font-bold uppercase">Prop Firm</span>
              <span className="text-xs text-secondary">FTMO Challenge #1</span>
            </div>
            <button onClick={() => setActiveTab('journal')} className="bg-accent hover:opacity-90 text-white text-xs px-3 md:px-4 py-2 rounded font-medium transition-colors">Log Trade</button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-8 relative">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
