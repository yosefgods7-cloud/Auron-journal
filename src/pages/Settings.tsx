import React, { useState } from 'react';
import { useAppStore } from '../lib/store';
import { Plus, X, Save } from 'lucide-react';
import { motion } from 'motion/react';

export function SettingsPage() {
  const { settings, updateSettings } = useAppStore();
  const [localSettings, setLocalSettings] = useState(settings);
  const [newItems, setNewItems] = useState({
    pairs: '',
    setupTypes: '',
    confluences: '',
    sessions: ''
  });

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
          <p className="text-secondary text-sm">Customize your trading parameters and dropdowns.</p>
        </div>
        <button 
          onClick={handleSave}
          className="flex items-center gap-2 bg-accent hover:bg-accent-secondary text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
        >
          <Save className="w-4 h-4" />
          Save Changes
        </button>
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
