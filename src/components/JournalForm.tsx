import React, { useState, useEffect } from 'react';
import { useAppStore, Trade, TradeStatus } from '../lib/store';
import { calculatePips } from '../lib/pipCalculator';
import { motion } from 'motion/react';
import { ImagePlus, X } from 'lucide-react';

interface JournalFormProps {
  onAboard: () => void;
  initialTrade?: Trade | null;
}

export function JournalForm({ onAboard, initialTrade }: JournalFormProps) {
  const { addTrade, updateTrade, settings, accounts } = useAppStore();
  
  const [trade, setTrade] = useState<Partial<Trade>>({
    accountId: '',
    pair: settings.pairs[0] || 'EURUSD',
    type: 'LONG',
    lotSize: 1,
    entryPrice: 0,
    exitPrice: 0,
    pips: 0,
    pnl: 0,
    commission: 0,
    swap: 0,
    rr: 0,
    date: new Date().toISOString().split('T')[0],
    entryTime: '08:00',
    exitTime: '09:00',
    setupType: settings.setupTypes[0] || '',
    setupGrade: '',
    session: settings.sessions[0] || '',
    confluences: [],
    emotions: { preTrade: '', duringTrade: '', postTrade: '' },
    screenshots: [],
    notes: '',
    status: 'BREAK_EVEN'
  });

  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [autoStatus, setAutoStatus] = useState(true);

  useEffect(() => {
    if (initialTrade) {
      setTrade(initialTrade);
      setAutoStatus(false);
    }
  }, [initialTrade]);

  // Recalculate pips when entry/exit changes
  useEffect(() => {
    if (trade.entryPrice && trade.exitPrice) {
      const pips = calculatePips(trade.entryPrice, trade.exitPrice, trade.type as any, trade.pair as string);
      setTrade(prev => ({ ...prev, pips: Number(pips.toFixed(1)) }));
    }
  }, [trade.entryPrice, trade.exitPrice, trade.type, trade.pair]);

  // Auto-set status if not overridden
  useEffect(() => {
    if (autoStatus && trade.status !== 'MISSED' && trade.status !== 'CANCELED') {
      const netPnl = (trade.pnl || 0) + (trade.commission || 0) + (trade.swap || 0);
      let newStatus: TradeStatus = 'BREAK_EVEN';
      if (netPnl > 0.05) newStatus = 'WIN';
      else if (netPnl < -0.05) newStatus = 'LOSS';
      
      setTrade(prev => ({ ...prev, status: newStatus }));
    }
  }, [trade.pnl, trade.commission, trade.swap, autoStatus]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Explicitly set account to undefined if empty string to match interface
    const accIdToSave = trade.accountId === '' ? undefined : trade.accountId;
    
    const finalTrade: Trade = {
      ...(trade as any),
      accountId: accIdToSave,
      id: initialTrade ? initialTrade.id : Date.now().toString(),
    };

    if (initialTrade) {
      updateTrade(finalTrade.id, finalTrade);
    } else {
      addTrade(finalTrade);
    }
    onAboard();
  };

  const handleConfluenceToggle = (c: string) => {
    const current = trade.confluences || [];
    if (current.includes(c)) {
      setTrade({ ...trade, confluences: current.filter(x => x !== c) });
    } else {
      setTrade({ ...trade, confluences: [...current, c] });
    }
  };

  const handleAddScreenshotUrl = () => {
    if (screenshotUrl.trim()) {
      setTrade({ ...trade, screenshots: [...(trade.screenshots || []), screenshotUrl.trim()] });
      setScreenshotUrl('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setTrade(prev => ({
        ...prev,
        screenshots: [...(prev.screenshots || []), base64String]
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // Reset input to allow selecting same file again
  };

  const InputClass = "w-full bg-surface border border-surface-border rounded px-4 py-2 text-sm focus:outline-none focus:border-accent text-primary";
  const LabelClass = "block text-[10px] uppercase tracking-wider text-secondary mb-1.5 font-medium";

  return (
    <motion.form 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 space-y-6"
      onSubmit={handleSubmit}
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
           <label className={LabelClass}>Account</label>
           <select className={InputClass} value={trade.accountId || ''} onChange={e => setTrade({...trade, accountId: e.target.value})}>
             <option value="">No Account</option>
             {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
           </select>
        </div>
        <div>
          <label className={LabelClass}>Pair</label>
          <select className={InputClass} value={trade.pair} onChange={e => setTrade({...trade, pair: e.target.value})}>
            {settings.pairs.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className={LabelClass}>Type</label>
          <select className={InputClass} value={trade.type} onChange={e => setTrade({...trade, type: e.target.value as 'LONG' | 'SHORT'})}>
            <option value="LONG">LONG</option>
            <option value="SHORT">SHORT</option>
          </select>
        </div>
        <div>
          <label className={LabelClass}>Session</label>
          <select className={InputClass} value={trade.session} onChange={e => setTrade({...trade, session: e.target.value})}>
            <option value="">Select...</option>
            {settings.sessions.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div>
          <label className={LabelClass}>Entry Price</label>
          <input type="number" step="0.00001" className={InputClass} value={trade.entryPrice || ''} onChange={e => setTrade({...trade, entryPrice: Number(e.target.value)})} required />
        </div>
        <div>
          <label className={LabelClass}>Exit Price</label>
          <input type="number" step="0.00001" className={InputClass} value={trade.exitPrice || ''} onChange={e => setTrade({...trade, exitPrice: Number(e.target.value)})} required />
        </div>
        <div>
          <label className={LabelClass}>Lot Size</label>
          <input type="number" step="0.01" className={InputClass} value={trade.lotSize || ''} onChange={e => setTrade({...trade, lotSize: Number(e.target.value)})} required />
        </div>
        <div>
          <label className={LabelClass}>Auto Pips</label>
          <input type="number" className={InputClass} value={trade.pips || ''} readOnly />
        </div>
        <div>
          <label className={LabelClass}>R:R</label>
          <input type="number" step="0.1" className={InputClass} value={trade.rr || ''} onChange={e => setTrade({...trade, rr: Number(e.target.value)})} placeholder="e.g. 2.5" />
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 border border-surface-border rounded-lg bg-surface-hover/30">
        <div>
          <label className={LabelClass}>Gross PnL ($)</label>
          <input type="number" step="0.01" className={InputClass} value={trade.pnl || ''} onChange={e => setTrade({...trade, pnl: Number(e.target.value)})} required />
        </div>
        <div>
          <label className={LabelClass}>Commission ($)</label>
          <input type="number" step="0.01" className={InputClass} value={trade.commission || ''} onChange={e => setTrade({...trade, commission: Number(e.target.value)})} placeholder="-10" />
        </div>
        <div>
          <label className={LabelClass}>Swap/Fees ($)</label>
          <input type="number" step="0.01" className={InputClass} value={trade.swap || ''} onChange={e => setTrade({...trade, swap: Number(e.target.value)})} placeholder="-5" />
        </div>
        <div>
          <label className={LabelClass}>Status</label>
          <select className={`w-full bg-surface border border-surface-border rounded px-4 py-2 text-sm focus:outline-none focus:border-accent ${trade.status === 'WIN' ? 'text-profit font-medium' : trade.status === 'LOSS' ? 'text-loss font-medium' : 'text-primary'}`} value={trade.status} onChange={e => { setTrade({...trade, status: e.target.value as TradeStatus}); setAutoStatus(false); }}>
            <option value="WIN">WIN</option>
            <option value="LOSS">LOSS</option>
            <option value="BREAK_EVEN">BREAK EVEN</option>
            <option value="MISSED">MISSED</option>
            <option value="CANCELED">CANCELED</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label className={LabelClass}>Date</label>
          <input type="date" className={InputClass} value={trade.date} onChange={e => setTrade({...trade, date: e.target.value})} required />
        </div>
        <div>
          <label className={LabelClass}>Entry Time</label>
          <input type="time" className={InputClass} value={trade.entryTime} onChange={e => setTrade({...trade, entryTime: e.target.value})} required />
        </div>
        <div>
          <label className={LabelClass}>Exit Time</label>
          <input type="time" className={InputClass} value={trade.exitTime} onChange={e => setTrade({...trade, exitTime: e.target.value})} required />
        </div>
        <div>
          <label className={LabelClass}>Setup Type</label>
          <select className={InputClass} value={trade.setupType} onChange={e => setTrade({...trade, setupType: e.target.value})}>
            <option value="">Various...</option>
            {settings.setupTypes.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-surface-border">
        {/* Left Side: Quality & Emotions */}
        <div className="space-y-4">
          <div>
            <label className={LabelClass}>Setup Grade</label>
            <div className="flex gap-2">
              {['A+', 'A', 'B', 'C'].map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setTrade({...trade, setupGrade: g as any})}
                  className={`flex-1 py-2 text-sm rounded border ${trade.setupGrade === g ? 'bg-accent/20 border-accent text-accent' : 'bg-surface border-surface-border text-secondary'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className={LabelClass}>Emotional State</label>
            <input type="text" placeholder="Pre Trade: (e.g., confident, anxious)" className={InputClass} value={trade.emotions?.preTrade} onChange={e => setTrade({...trade, emotions: { ...trade.emotions!, preTrade: e.target.value }})} />
            <input type="text" placeholder="During Trade: (e.g., patient, stressed)" className={InputClass} value={trade.emotions?.duringTrade} onChange={e => setTrade({...trade, emotions: { ...trade.emotions!, duringTrade: e.target.value }})} />
            <input type="text" placeholder="Post Trade: (e.g., relieved, frustrated)" className={InputClass} value={trade.emotions?.postTrade} onChange={e => setTrade({...trade, emotions: { ...trade.emotions!, postTrade: e.target.value }})} />
          </div>
        </div>

        {/* Right Side: Confluences & Screenshots */}
        <div className="space-y-4">
          <div>
            <label className={LabelClass}>Confluences</label>
            <div className="flex flex-wrap gap-2">
              {settings.confluences.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleConfluenceToggle(c)}
                  className={`px-3 py-1 text-xs rounded-full border transition-colors ${trade.confluences?.includes(c) ? 'bg-[var(--accent-glow)]/10 border-[var(--accent-glow)] text-[var(--accent-glow)]' : 'bg-surface border-surface-border text-secondary'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className={LabelClass}>Screenshots</label>
            <div className="flex gap-2 mb-2">
              <input type="url" placeholder="https://prnt.sc/... or Image URL" className={InputClass} value={screenshotUrl} onChange={e => setScreenshotUrl(e.target.value)} />
              <button type="button" onClick={handleAddScreenshotUrl} className="bg-surface-hover text-primary p-2 flex items-center justify-center rounded border border-surface-border">
                <ImagePlus className="w-4 h-4" />
              </button>
            </div>
            <div className="mb-4">
              <input
                type="file"
                accept="image/*"
                id="file-upload"
                className="hidden"
                onChange={handleFileUpload}
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer w-full flex items-center justify-center gap-2 border border-dashed border-surface-border py-4 rounded-lg bg-surface-hover/30 text-secondary hover:text-primary hover:border-secondary transition-colors text-xs font-medium"
              >
                <ImagePlus className="w-4 h-4" />
                Upload Image File
              </label>
            </div>
            {trade.screenshots && trade.screenshots.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {trade.screenshots.map((s, i) => (
                  <div key={i} className="relative group w-16 h-16 rounded overflow-hidden border border-surface-border flex-shrink-0">
                    <img src={s} alt="screenshot" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <button type="button" onClick={() => setTrade({...trade, screenshots: trade.screenshots?.filter((_, idx) => idx !== i)})} className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div>
        <label className={LabelClass}>Notes / Execution Details</label>
        <textarea className={`${InputClass} h-24`} value={trade.notes} onChange={e => setTrade({...trade, notes: e.target.value})} placeholder="What did you see? How did you manage it?" />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <button type="button" onClick={onAboard} className="px-6 py-2.5 text-sm text-secondary hover:text-primary font-medium transition-colors">Cancel</button>
        <button type="submit" className="px-8 py-2.5 text-sm bg-accent hover:bg-accent-secondary text-white rounded-lg font-medium transition-colors">
          {initialTrade ? 'Update Trade' : 'Save Execution'}
        </button>
      </div>
    </motion.form>
  );
}
