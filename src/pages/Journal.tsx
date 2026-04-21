import React, { useState } from 'react';
import { useAppStore, Trade } from '../lib/store';
import { JournalForm } from '../components/JournalForm';
import { cn } from '../lib/utils';
import { Plus, Edit2, Copy, Trash2 } from 'lucide-react';

export function Journal() {
  const { trades, deleteTrade, duplicateTrade } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);

  const handleEdit = (trade: Trade) => {
    setEditingTrade(trade);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setEditingTrade(null);
    setShowForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-light tracking-tight mb-2">Trade Execution</h1>
          <p className="text-secondary text-sm">Log your executions and tag mistakes.</p>
        </div>
        <button 
          onClick={() => { setEditingTrade(null); setShowForm(!showForm); }}
          className="flex items-center gap-2 bg-accent hover:bg-accent-secondary text-white px-5 py-2.5 rounded-lg font-medium transition-colors"
        >
          <Plus className="w-5 h-5" />
          Log Trade
        </button>
      </div>

      {showForm && (
        <JournalForm onAboard={handleCloseForm} initialTrade={editingTrade} />
      )}

      <div className="glass-panel">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[1000px]">
            <div className="grid grid-cols-[1fr_2fr_1fr_1fr_1fr_1.5fr_1fr] border-b border-surface-border px-6 py-4 bg-surface-hover/30">
              <span className="col-header">Date & Time</span>
              <span className="col-header">Pair & Setup</span>
              <span className="col-header text-center">Type</span>
              <span className="col-header text-center">Lots / Pips</span>
              <span className="col-header text-right">PnL</span>
              <span className="col-header text-center">Grade</span>
              <span className="col-header text-right">Actions</span>
            </div>
            
            <div className="divide-y divide-surface-border">
              {trades.map((trade) => (
                <div key={trade.id} className="grid grid-cols-[1fr_2fr_1fr_1fr_1fr_1.5fr_1fr] px-6 py-4 hover:bg-surface-hover/50 transition-colors items-center text-sm">
                  <div className="flex flex-col">
                    <span className="font-mono text-primary text-xs">{trade.date}</span>
                    <span className="font-mono text-secondary text-[10px]">{trade.entryTime} - {trade.exitTime}</span>
                  </div>
                  
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                       <span className="font-semibold text-primary">{trade.pair}</span>
                       <span className="text-[10px] bg-surface-border px-1.5 py-0.5 rounded text-secondary">{trade.session}</span>
                       {trade.screenshots && trade.screenshots.length > 0 && (
                         <span className="text-[10px] text-accent border border-accent/30 bg-accent/10 px-1.5 py-0.5 rounded">
                           {trade.screenshots.length} IMG
                         </span>
                       )}
                    </div>
                    <span className="text-xs text-secondary">{trade.setupType || 'No Setup'}</span>
                  </div>
                  
                  <div className="text-center">
                     <span className={cn("text-xs font-bold px-2 py-1 rounded", trade.type === 'LONG' ? "bg-[rgba(251,146,60,0.1)] text-[rgba(251,146,60,1)]" : "bg-[rgba(96,165,250,0.1)] text-[rgba(96,165,250,1)]")}>{trade.type === 'LONG' ? 'Long' : 'Short'}</span>
                  </div>
                  
                  <div className="flex flex-col text-center">
                    <span className="font-mono text-primary">{trade.lotSize}</span>
                    <span className="font-mono text-secondary text-[10px]">{trade.pips} pips</span>
                  </div>
                  
                  <div className={cn("font-mono font-medium text-right flex flex-col", trade.pnl > 0 ? "text-profit" : trade.pnl < 0 ? "text-loss" : "text-secondary")}>
                    <span>{trade.pnl > 0 ? '+' : ''}${Math.abs(trade.pnl).toLocaleString()}</span>
                  </div>
                  
                  <div className="flex justify-center gap-1">
                     {trade.setupGrade && (
                        <span className={cn("px-2 py-1 rounded text-[10px] font-bold", trade.setupGrade === 'A+' ? 'bg-profit/10 text-profit' : trade.setupGrade === 'A' ? 'bg-accent/10 text-accent' : trade.setupGrade === 'B' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-loss/10 text-loss')}>
                            {trade.setupGrade}
                        </span>
                     )}
                  </div>

                  <div className="flex items-center justify-end gap-2 text-secondary">
                    <button onClick={() => duplicateTrade(trade.id)} className="p-1.5 hover:text-primary hover:bg-surface rounded transition-colors" title="Duplicate">
                      <Copy className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleEdit(trade)} className="p-1.5 hover:text-accent hover:bg-accent/10 rounded transition-colors" title="Edit">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteTrade(trade.id)} className="p-1.5 hover:text-loss hover:bg-loss/10 rounded transition-colors" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {trades.length === 0 && (
                <div className="py-12 text-center text-sm text-secondary">No trades logged yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
