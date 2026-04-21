import { create } from 'zustand';
import { saveEncryptedState } from './authUtils';

export type TradeStatus = 'WIN' | 'LOSS' | 'BREAK_EVEN';

export interface EmotionMetrics {
  preTrade: string;
  duringTrade: string;
  postTrade: string;
}

export interface Trade {
  id: string;
  pair: string;
  type: 'LONG' | 'SHORT';
  entryPrice: number;
  exitPrice: number;
  lotSize: number;
  pips: number;
  pnl: number;
  date: string;
  entryTime: string;
  exitTime: string;
  setupType: string;
  setupGrade: 'A+' | 'A' | 'B' | 'C' | '';
  session: string;
  confluences: string[];
  emotions: EmotionMetrics;
  screenshots: string[]; // URLs or Base64
  notes: string;
  status: TradeStatus;
}

export interface PropFirmAccount {
  id: string;
  name: string;
  balance: number;
  initialBalance: number;
  phase: 'PHASE_1' | 'PHASE_2' | 'FUNDED';
  profitTarget: number;
  maxDrawdown: number;
  maxDailyLoss: number;
}

export interface TradePlan {
  id: string;
  type: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  date: string; // YYYY-MM-DD or YYYY-Www or YYYY-MM
  notes: string;
  targetTrades: number;
  screenshots: string[];
}

export interface JournalSettings {
  pairs: string[];
  setupTypes: string[];
  confluences: string[];
  sessions: string[];
}

interface AppState {
  theme: 'dark' | 'light' | 'auron';
  setTheme: (theme: 'dark' | 'light' | 'auron') => void;
  encryptionKey: string | null;
  setEncryptionKey: (key: string | null) => void;
  
  trades: Trade[];
  addTrade: (trade: Trade) => void;
  updateTrade: (id: string, trade: Partial<Trade>) => void;
  deleteTrade: (id: string) => void;
  duplicateTrade: (id: string) => void;
  
  accounts: PropFirmAccount[];
  activeAccountId: string | null;
  setActiveAccount: (id: string) => void;
  
  settings: JournalSettings;
  updateSettings: (settings: JournalSettings) => void;
  
  tradePlans: TradePlan[];
  addTradePlan: (plan: TradePlan) => void;
  updateTradePlan: (id: string, plan: Partial<TradePlan>) => void;
  deleteTradePlan: (id: string) => void;
  
  // Method to hydrate state after successful login
  hydrateStore: (state: Partial<AppState>) => void;
}

const DEFAULT_SETTINGS: JournalSettings = {
  pairs: ['EURUSD', 'GBPUSD', 'US30', 'NAS100', 'XAUUSD', 'BTCUSD'],
  setupTypes: ['Breakout', 'Reversal', 'Continuation', 'Fair Value Gap'],
  confluences: ['Order Block', 'Fibonacci', 'Trendline', 'Moving Average', 'RSI Divergence', 'Session High/Low'],
  sessions: ['London', 'New York', 'Asian', 'Sydney'],
};

// Middleware to auto-save on state changes IF encryption key is present
const saveStateMiddleware = (config: any) => (set: any, get: any, api: any) => config((args: any) => {
  set(args);
  const state = get();
  if (state.encryptionKey) {
    const stateToSave = {
      trades: state.trades,
      accounts: state.accounts,
      activeAccountId: state.activeAccountId,
      settings: state.settings,
      tradePlans: state.tradePlans,
      theme: state.theme,
    };
    saveEncryptedState(stateToSave, state.encryptionKey);
  }
}, get, api);

export const useAppStore = create<AppState>(saveStateMiddleware((set: any, get: any) => ({
  theme: 'auron',
  setTheme: (theme: 'dark' | 'light' | 'auron') => {
    document.documentElement.className = theme;
    set({ theme });
  },
  encryptionKey: null,
  setEncryptionKey: (key: string | null) => set({ encryptionKey: key }),
  
  trades: [],
  addTrade: (trade: Trade) => set((state: AppState) => ({ trades: [trade, ...state.trades] })),
  updateTrade: (id: string, update: Partial<Trade>) => set((state: AppState) => ({
    trades: state.trades.map(t => t.id === id ? { ...t, ...update } : t)
  })),
  deleteTrade: (id: string) => set((state: AppState) => ({
    trades: state.trades.filter(t => t.id !== id)
  })),
  duplicateTrade: (id: string) => set((state: AppState) => {
    const trade = state.trades.find(t => t.id === id);
    if (!trade) return state;
    const clone = { ...trade, id: Date.now().toString(), date: new Date().toISOString().split('T')[0] };
    return { trades: [clone, ...state.trades] };
  }),
  
  accounts: [],
  activeAccountId: null,
  setActiveAccount: (id: string) => set({ activeAccountId: id }),
  
  settings: DEFAULT_SETTINGS,
  updateSettings: (settings: JournalSettings) => set({ settings }),
  
  tradePlans: [],
  addTradePlan: (plan: TradePlan) => set((state: AppState) => ({ tradePlans: [plan, ...state.tradePlans] })),
  updateTradePlan: (id: string, update: Partial<TradePlan>) => set((state: AppState) => ({
    tradePlans: state.tradePlans.map(p => p.id === id ? { ...p, ...update } : p)
  })),
  deleteTradePlan: (id: string) => set((state: AppState) => ({
    tradePlans: state.tradePlans.filter(p => p.id !== id)
  })),
  
  hydrateStore: (savedState: Partial<AppState>) => set((state: AppState) => ({
    trades: savedState.trades || state.trades,
    accounts: savedState.accounts || state.accounts,
    activeAccountId: savedState.activeAccountId || state.activeAccountId,
    settings: savedState.settings || state.settings,
    tradePlans: savedState.tradePlans || state.tradePlans,
    theme: savedState.theme || state.theme,
  })),
})));
