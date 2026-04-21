import React, { useState } from 'react';
import { useAppStore, TradePlan } from '../lib/store';
import { CheckSquare, Calendar, Target, Plus, Trash2, ImagePlus, X } from 'lucide-react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';

export function TradePlanPage() {
  const { tradePlans, addTradePlan, deleteTradePlan } = useAppStore();
  const [activeTab, setActiveTab] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY'>('DAILY');
  const [showAdd, setShowAdd] = useState(false);

  const [newPlan, setNewPlan] = useState<Partial<TradePlan>>({
    type: 'DAILY',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    targetTrades: 3,
    screenshots: []
  });

  const filteredPlans = tradePlans.filter(p => p.type === activeTab);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setNewPlan(prev => ({
        ...prev,
        screenshots: [...(prev.screenshots || []), base64String]
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // Reset input to allow selecting same file again
  };

  const removeScreenshot = (indexToRemove: number) => {
    setNewPlan(prev => ({
      ...prev,
      screenshots: prev.screenshots?.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTradePlan({
      id: Date.now().toString(),
      type: activeTab,
      date: newPlan.date || new Date().toISOString().split('T')[0],
      notes: newPlan.notes || '',
      targetTrades: newPlan.targetTrades || 0,
      screenshots: newPlan.screenshots || []
    });
    setShowAdd(false);
    setNewPlan({ type: activeTab, date: new Date().toISOString().split('T')[0], notes: '', targetTrades: 3, screenshots: [] });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-light tracking-tight mb-2">Trade Planning</h1>
          <p className="text-secondary text-sm">Prepare and review your daily, weekly, and monthly objectives.</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 bg-accent hover:bg-accent-secondary text-white px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New {activeTab.charAt(0) + activeTab.slice(1).toLowerCase()} Plan
        </button>
      </div>

      <div className="flex border-b border-surface-border">
        {['DAILY', 'WEEKLY', 'MONTHLY'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab ? 'border-accent text-primary' : 'border-transparent text-secondary hover:text-primary'
            }`}
          >
            {tab.charAt(0) + tab.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {showAdd && (
        <motion.form 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 space-y-4"
          onSubmit={handleSubmit}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase text-secondary mb-1">Date Target</label>
              <input type="date" className="w-full bg-surface border border-surface-border rounded-lg px-4 py-2 text-sm focus:border-accent text-primary" value={newPlan.date} onChange={e => setNewPlan({...newPlan, date: e.target.value})} required />
            </div>
            <div>
              <label className="block text-xs uppercase text-secondary mb-1">Target Number of Trades limit</label>
              <input type="number" className="w-full bg-surface border border-surface-border rounded-lg px-4 py-2 text-sm focus:border-accent text-primary" value={newPlan.targetTrades} onChange={e => setNewPlan({...newPlan, targetTrades: Number(e.target.value)})} required />
            </div>
          </div>
          <div>
            <label className="block text-xs uppercase text-secondary mb-1">Trading Plan / Notes (Markdown supported)</label>
            <textarea className="w-full bg-surface border border-surface-border rounded-lg px-4 py-2 text-sm focus:border-accent text-primary h-32" value={newPlan.notes} onChange={e => setNewPlan({...newPlan, notes: e.target.value})} placeholder="- Expected pairs to watch&#10;- Key levels&#10;- Emotional guidelines" required />
          </div>

          <div>
             <label className="block text-xs uppercase text-secondary mb-1">Upload Chart/Plan Screenshots</label>
             <div className="mb-4">
              <input
                type="file"
                accept="image/*"
                id="plan-file-upload"
                className="hidden"
                onChange={handleFileUpload}
              />
              <label
                htmlFor="plan-file-upload"
                className="cursor-pointer w-full flex items-center justify-center gap-2 border border-dashed border-surface-border py-4 rounded-lg bg-surface-hover/30 text-secondary hover:text-primary hover:border-secondary transition-colors text-xs font-medium"
              >
                <ImagePlus className="w-4 h-4" />
                Upload Image File
              </label>
            </div>
            {newPlan.screenshots && newPlan.screenshots.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {newPlan.screenshots.map((s, i) => (
                  <div key={i} className="relative group w-16 h-16 rounded overflow-hidden border border-surface-border flex-shrink-0">
                    <img src={s} alt="screenshot" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <button type="button" onClick={() => removeScreenshot(i)} className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm text-secondary hover:text-primary transition-colors">Cancel</button>
            <button type="submit" className="px-6 py-2 text-sm bg-primary text-background rounded-lg font-medium hover:opacity-90 transition-opacity">Save Plan</button>
          </div>
        </motion.form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPlans.map(plan => (
          <div key={plan.id} className="glass-panel p-6 flex flex-col relative group">
            <button onClick={() => deleteTradePlan(plan.id)} className="absolute top-4 right-4 text-secondary hover:text-loss opacity-0 group-hover:opacity-100 transition-opacity">
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-accent" />
              <h3 className="font-medium text-primary">{plan.date}</h3>
            </div>
            <div className="flex items-center gap-2 mb-4 text-sm text-secondary bg-surface-hover w-fit px-3 py-1 rounded">
              <Target className="w-4 h-4" />
              Max {plan.targetTrades} Trades
            </div>
            <div className="markdown-body text-sm text-tertiary flex-1 prose-invert mb-4">
              <ReactMarkdown>{plan.notes}</ReactMarkdown>
            </div>
            
            {plan.screenshots && plan.screenshots.length > 0 && (
               <div className="mt-auto pt-4 border-t border-surface-border">
                 <p className="text-[10px] text-secondary uppercase tracking-widest mb-2 font-medium">Screenshots</p>
                 <div className="flex gap-2 overflow-x-auto pb-1">
                   {plan.screenshots.map((s, i) => (
                      <a key={i} href={s} target="_blank" rel="noopener noreferrer" className="block w-12 h-12 rounded overflow-hidden border border-surface-border flex-shrink-0 hover:border-accent transition-colors">
                        <img src={s} alt={`Plan screenshot ${i+1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </a>
                   ))}
                 </div>
               </div>
            )}
          </div>
        ))}
        {filteredPlans.length === 0 && !showAdd && (
          <div className="col-span-full py-12 text-center border border-dashed border-surface-border rounded-xl">
            <p className="text-secondary text-sm">No {activeTab.toLowerCase()} plans found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
