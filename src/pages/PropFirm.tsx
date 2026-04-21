import React from 'react';
import { Briefcase, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../lib/store';
import { cn } from '../lib/utils';

export function PropFirm() {
  const { accounts, activeAccountId, setActiveAccount } = useAppStore();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-display font-light tracking-tight mb-2">Challenge Tracker</h1>
        <p className="text-secondary text-sm">Monitor your evaluation metrics to ensure you stay within drawdown limits.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {accounts.map(account => {
          const isActive = account.id === activeAccountId;
          const currentProfit = account.balance - account.initialBalance;
          const profitTargetDist = account.profitTarget ? (currentProfit / (account.profitTarget - account.initialBalance)) * 100 : 100;
          
          return (
            <div 
              key={account.id} 
              className={cn(
                "glass-panel p-6 transition-all cursor-pointer",
                isActive ? "ring-2 ring-accent shadow-lg shadow-accent/10" : "hover:border-secondary"
              )}
              onClick={() => setActiveAccount(account.id)}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-[10px] font-semibold text-secondary uppercase tracking-wider mb-2">{account.name}</h4>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-surface-hover text-secondary inline-block">
                    {account.phase.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-[10px] mb-1.5">
                    <span className="text-secondary">Profit Target (${account.profitTarget.toLocaleString()})</span>
                    <span className="text-accent">{Math.round(100 - profitTargetDist)}%</span>
                  </div>
                  <div className="w-full bg-surface-hover h-2 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full transition-all duration-1000", currentProfit >= 0 ? "bg-[var(--accent-secondary)]" : "bg-loss")} 
                      style={{ width: `${Math.min(100, Math.max(0, currentProfit >= 0 ? 50 + (profitTargetDist/2) : 50 - Math.abs(currentProfit/account.initialBalance)*500))}%` }} 
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[10px] mb-1.5">
                    <span className="text-secondary">Daily Loss Limit (${account.maxDailyLoss.toLocaleString()})</span>
                    <span className="text-loss font-mono">
                      Safe Zone
                    </span>
                  </div>
                  <div className="w-full bg-surface-hover h-2 rounded-full overflow-hidden">
                    <div className="bg-loss/40 h-full" style={{ width: '9%' }} />
                  </div>
                </div>

                <button className="w-full mt-4 py-2 border border-surface-border hover:border-secondary rounded-lg text-xs text-primary transition-colors">View Rules Checklist</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
