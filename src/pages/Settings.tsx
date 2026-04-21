import React, { useState, useRef } from 'react';
import { useAppStore } from '../lib/store';
import { Plus, X, Save, Key, Download, Upload, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export function SettingsPage() {
  const { settings, updateSettings, userApiKey, setUserApiKey, trades, accounts, tradePlans, theme, hydrateStore } = useAppStore();
  const [localSettings, setLocalSettings] = useState(settings);
  const [localApiKey, setLocalApiKey] = useState(userApiKey || '');
  const [newItems, setNewItems] = useState({
    pairs: '',
    setupTypes: '',
    confluences: '',
    sessions: ''
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRemove = (key: keyof typeof settings, index: number) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }));
  };

  const handleAdd = (key: keyof typeof settings) => {
    if (!newItems[key].trim()) return;
    setLocalSettings(prev => ({
      ...prev,
      [key]: [...prev[key], newItems[key].trim()]
    }));
    setNewItems(prev => ({ ...prev, [key]: '' }));
  };

  const handleSave = () => {
    updateSettings(localSettings);
    setUserApiKey(localApiKey.trim() || null);
    alert('Settings saved successfully.');
  };
  
  const handleExport = () => {
    const backupData = { trades, accounts, tradePlans, settings, theme };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `auron_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.trades || data.accounts || data.settings) {
           hydrateStore(data);
           setLocalSettings(data.settings || settings);
           alert('Data imported successfully!');
        } else {
           alert('Invalid backup file format.');
        }
      } catch (err) {
        alert('Failed to parse backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // reset 
  };

  const renderSection = (title: string, key: keyof typeof settings, placeholder: string) => (
    <div className="glass-panel p-6">
      <h3 className="text-sm font-medium uppercase tracking-wider text-primary mb-4">{title}</h3>
      <div className="flex flex-wrap gap-2 mb-4">
        {localSettings[key].map((item, idx) => (
          <div key={idx} className="flex items-center gap-2 bg-surface-hover px-3 py-1.5 rounded-md border border-surface-border">
            <span className="text-sm">{item}</span>
            <button onClick={() => handleRemove(key, idx)} className="text-secondary hover:text-loss transition-colors">
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input 
          type="text" 
          value={newItems[key]}
          onChange={(e) => setNewItems(prev => ({ ...prev, [key]: e.target.value }))}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd(key)}
          placeholder={placeholder}
          className="flex-1 bg-surface border border-surface-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-accent text-primary"
        />
        <button 
          onClick={() => handleAdd(key)}
          className="bg-surface-hover hover:bg-surface-border text-primary px-4 py-2 rounded-lg transition-colors flex items-center justify-center"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-light tracking-tight mb-2">Journal Settings</h1>
          <p className="text-secondary text-sm">Customize your trading parameters and system data.</p>
        </div>
        <button 
          onClick={handleSave}
          className="flex items-center gap-2 bg-accent hover:bg-accent-secondary text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
        >
          <Save className="w-4 h-4" />
          Save Changes
        </button>
      </div>
      
      {/* System Integration Section */}
      <div className="glass-panel p-6 border-l-4 border-l-accent">
        <h3 className="text-sm font-medium uppercase tracking-wider text-primary mb-4 flex items-center gap-2">
           <ShieldCheck className="w-4 h-4 text-accent" /> System Integrations & Data
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="space-y-2">
             <label className="block text-xs uppercase tracking-wider text-secondary mb-1 flex items-center gap-2"><Key className="w-3 h-3" /> Gemini API Key <span className="lowercase text-[10px] text-accent/80">(Personal Override)</span></label>
             <input type="password" placeholder="AI Studio Key Active..." value={localApiKey} onChange={e => setLocalApiKey(e.target.value)} className="w-full bg-surface border border-surface-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent text-primary" />
             <p className="text-[10px] text-secondary">Entering a key here will override the default AI Studio environment variable purely for your local vault.</p>
           </div>
           
           <div className="space-y-4">
              <label className="block text-xs uppercase tracking-wider text-secondary mb-1">Local Data Management</label>
              <div className="flex flex-col sm:flex-row gap-3">
                 <button onClick={handleExport} className="flex-1 flex items-center justify-center gap-2 bg-surface hover:bg-surface-hover border border-surface-border px-4 py-2.5 rounded-lg text-sm text-primary transition-colors font-medium">
                    <Download className="w-4 h-4" /> Backup JSON
                 </button>
                 <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
                 <button onClick={() => fileInputRef.current?.click()} className="flex-1 flex items-center justify-center gap-2 bg-surface hover:bg-surface-hover border border-surface-border px-4 py-2.5 rounded-lg text-sm text-primary transition-colors font-medium">
                    <Upload className="w-4 h-4" /> Import Data
                 </button>
              </div>
              <p className="text-[10px] text-secondary">Export your vault data locally before migrating or clearing your browser completely to ensure no trade loss.</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {renderSection('Trading Pairs', 'pairs', 'Add Pair (e.g., EURUSD, US30)')}
        {renderSection('Setup Types', 'setupTypes', 'Add Setup (e.g., Breakout)')}
        {renderSection('Confluences', 'confluences', 'Add Confluence (e.g., Order Block)')}
        {renderSection('Trading Sessions', 'sessions', 'Add Session (e.g., London)')}
      </div>
    </div>
  );
}
