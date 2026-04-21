import React, { useMemo } from 'react';
import { useAppStore } from '../lib/store';
import { MetricCard } from '../components/MetricCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, Percent, Target, Activity } from 'lucide-react';
import { motion } from 'motion/react';

export function Dashboard() {
  const { trades, accounts, activeAccountId } = useAppStore();

  const activeAccount = accounts.find(a => a.id === activeAccountId);

  const stats = useMemo(() => {
    const totalTrades = trades.length;
    const wins = trades.filter(t => t.status === 'WIN').length;
    const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
    
    const grossProfit = trades.filter(t => t.pnl > 0).reduce((acc, t) => acc + t.pnl, 0);
    const grossLoss = trades.filter(t => t.pnl < 0).reduce((acc, t) => acc + Math.abs(t.pnl), 0);
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : (grossProfit > 0 ? Number.POSITIVE_INFINITY : 0);
    
    const totalPnl = trades.reduce((acc, t) => acc + t.pnl, 0);

    // Calculate equity curve
    let currentEquity = activeAccount ? activeAccount.initialBalance : 100000;
    const sortedTrades = [...trades].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    const equityData = [{ name: 'Start', equity: currentEquity }];
    sortedTrades.forEach((t, i) => {
      currentEquity += t.pnl;
      equityData.push({ name: `T${i + 1}`, equity: currentEquity });
    });

    return { totalTrades, winRate, profitFactor, totalPnl, equityData };
  }, [trades, activeAccount]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-display font-light tracking-tight mb-2">Performance Overview</h1>
        <p className="text-secondary text-sm">Track your edge and statistical expectancy.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Net PnL" 
          value={`$${stats.totalPnl.toLocaleString()}`} 
          trend={stats.totalPnl >= 0 ? 'up' : 'down'}
          subValue={stats.totalPnl >= 0 ? '+ Profit' : 'Loss'}
          icon={<TrendingUp className="w-5 h-5" />}
          delay={0.1}
        />
        <MetricCard 
          title="Win Rate" 
          value={`${stats.winRate.toFixed(1)}%`} 
          icon={<Percent className="w-5 h-5" />}
          delay={0.2}
        />
        <MetricCard 
          title="Profit Factor" 
          value={stats.profitFactor === Number.POSITIVE_INFINITY ? 'â' : stats.profitFactor.toFixed(2)} 
          icon={<Target className="w-5 h-5" />}
          delay={0.3}
        />
        <MetricCard 
          title="Total Trades" 
          value={stats.totalTrades} 
          icon={<Activity className="w-5 h-5" />}
          delay={0.4}
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="glass-panel p-6 h-[280px]"
      >
        <h3 className="text-sm font-medium text-primary mb-6">Equity Growth Curve</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={stats.equityData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-light)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--accent-light)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-surface-border)" />
            <XAxis dataKey="name" stroke="var(--color-secondary)" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis 
              stroke="var(--color-secondary)" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
              domain={['auto', 'auto']}
              tickFormatter={(val) => `$${val.toLocaleString()}`}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-surface-border)', borderRadius: '8px' }}
              itemStyle={{ color: 'var(--color-primary)' }}
            />
            <Area type="monotone" dataKey="equity" stroke="var(--accent-light)" strokeWidth={2} fillOpacity={1} fill="url(#colorEquity)" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
