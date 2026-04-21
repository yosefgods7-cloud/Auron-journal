import React, { useState, useEffect } from 'react';
import { Brain, Lock, KeyRound } from 'lucide-react';
import { hasPasswordsSet, setPasswords, verifyPassword, loadEncryptedState } from '../lib/authUtils';
import { useAppStore } from '../lib/store';
import { motion } from 'motion/react';

const MOCK_ACCOUNTS = [
  { id: '1', name: '100k Evaluation', balance: 102500, initialBalance: 100000, phase: 'PHASE_1' as const, profitTarget: 110000, maxDrawdown: 90000, maxDailyLoss: 95000 },
];

export function AuthScreen({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [isSetup, setIsSetup] = useState(false);
  const [mainPin, setMainPin] = useState('');
  const [recoveryPin, setRecoveryPin] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [error, setError] = useState('');
  
  const { setEncryptionKey, hydrateStore, setActiveAccount, accounts } = useAppStore();

  useEffect(() => {
    setIsSetup(!hasPasswordsSet());
  }, []);

  const handleSetup = (e: React.FormEvent) => {
    e.preventDefault();
    if (mainPin.length < 4 || recoveryPin.length < 4) {
      setError('Passwords must be at least 4 characters long.');
      return;
    }
    setPasswords(mainPin, recoveryPin);
    
    // Auto-login after setup
    setEncryptionKey(mainPin);
    if (accounts.length === 0) {
        hydrateStore({ accounts: MOCK_ACCOUNTS, activeAccountId: MOCK_ACCOUNTS[0].id });
    }
    onAuthenticated();
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const type = verifyPassword(loginPin);
    
    if (type) {
      setEncryptionKey(loginPin);
      
      // Load and hydrate encrypted state
      const decryptedState = loadEncryptedState(loginPin);
      if (decryptedState) {
        hydrateStore(decryptedState);
      } else {
        // If first login or data corrupted but password is correct
        if (accounts.length === 0) {
            hydrateStore({ accounts: MOCK_ACCOUNTS, activeAccountId: MOCK_ACCOUNTS[0].id });
        }
      }
      onAuthenticated();
    } else {
      setError('Incorrect password.');
    }
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col items-center justify-center p-4 z-50">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel p-8 w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mb-4 border border-accent/20">
            <Lock className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-2xl font-display font-bold text-primary tracking-tight">AURON SECURE</h1>
          <p className="text-sm text-secondary mt-1 text-center">Encrypted Local Vault</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-loss/10 border border-loss/20 text-loss text-xs rounded text-center">
            {error}
          </div>
        )}

        {isSetup ? (
          <form onSubmit={handleSetup} className="space-y-4">
            <div>
              <label className="block text-xs uppercase text-secondary mb-1">Main Password</label>
              <input
                type="password"
                value={mainPin}
                onChange={e => setMainPin(e.target.value)}
                className="w-full bg-surface border border-surface-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent text-primary"
                placeholder="Enter Main Password"
                required
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-secondary mb-1">Recovery Password (Backup)</label>
              <input
                type="password"
                value={recoveryPin}
                onChange={e => setRecoveryPin(e.target.value)}
                className="w-full bg-surface border border-surface-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent text-primary"
                placeholder="Enter Recovery Password"
                required
              />
            </div>
            <button type="submit" className="w-full bg-accent hover:bg-accent-secondary text-white font-medium py-3 rounded-lg transition-colors mt-2">
              Setup Vault
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase text-secondary mb-1">Vault Password</label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary" />
                <input
                  type="password"
                  value={loginPin}
                  onChange={e => setLoginPin(e.target.value)}
                  className="w-full bg-surface border border-surface-border rounded-lg pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-accent text-primary"
                  placeholder="Enter Password"
                  required
                />
              </div>
            </div>
            <button type="submit" className="w-full bg-accent hover:bg-accent-secondary text-white font-medium py-3 rounded-lg transition-colors mt-2">
              Unlock Vault
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
