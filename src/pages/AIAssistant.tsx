import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Brain, Sparkles, AlertCircle } from 'lucide-react';
import { useAppStore } from '../lib/store';
import { analyzeTrades } from '../lib/gemini';
import { motion } from 'motion/react';

export function AIAssistant() {
  const { trades } = useAppStore();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      // Get last 10 trades to avoid token limits
      const recentTrades = trades.slice(0, 10).map(t => ({
        date: t.date,
        pair: t.pair,
        type: t.type,
        pnl: t.pnl,
        status: t.status
      }));
      
      const result = await analyzeTrades(JSON.stringify(recentTrades, null, 2));
      setAnalysis(result);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
          <Brain className="w-6 h-6 text-accent" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-light tracking-tight">AI Risk Manager</h1>
          <p className="text-secondary text-sm">Get real-time psychological and statistical insights from Gemini 1.5 Pro.</p>
        </div>
      </div>

      <div className="glass-panel p-8 flex flex-col items-center justify-center text-center space-y-6">
        <div className="max-w-md">
          <h3 className="text-xl font-medium mb-2">Analyze Recent Performance</h3>
          <p className="text-secondary text-sm mb-6">Send your 10 most recent trades to your AI risk manager for deep pattern analysis and feedback.</p>
          
          <button 
            onClick={handleAnalyze}
            disabled={loading || trades.length === 0}
            className="w-full flex items-center justify-center gap-2 bg-accent text-white px-6 py-3 rounded-xl font-medium hover:bg-accent-secondary disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <span className="animate-pulse">Analyzing Data...</span>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Insights
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-loss/10 text-loss p-4 rounded-lg flex items-center gap-2 text-sm border border-loss/20">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {analysis && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-900/20 to-purple-900/10 border border-[var(--accent-secondary)]/30 p-8 rounded-xl"
        >
          <div className="flex items-center gap-2 mb-6">
            <div className="w-2 h-2 bg-[var(--accent-glow)] rounded-full shadow-[0_0_8px_rgba(96,165,250,0.6)]"></div>
            <span className="text-[11px] font-bold text-blue-300 uppercase tracking-widest">Gemini Risk Assessment</span>
          </div>
          <div className="markdown-body text-sm text-tertiary leading-relaxed space-y-4 font-sans">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
          <div className="text-[10px] text-secondary font-mono mt-6 pt-6 border-t border-surface-border">Source: Gemini 1.5 Pro • Proprietary Trading Desk</div>
        </motion.div>
      )}
    </div>
  );
}
