import React, { useMemo, useState } from 'react';
import { useAppStore, Trade } from '../lib/store';
import { MetricCard } from '../components/MetricCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, BarChart, Bar, Cell } from 'recharts';
import { TrendingUp, Percent, Target, Activity, Calendar as CalendarIcon, BarChart3, Crosshair, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, parseISO, getDay, getHours, startOfWeek, addDays, getMonth, isSameMonth, startOfMonth, getDaysInMonth } from 'date-fns';
import { cn } from '../lib/utils';

export function Dashboard() {
  const { trades, accounts, activeAccountId } = useAppStore();
  const [viewMode, setViewMode] = useState<'OVERVIEW' | 'DEEP_DIVE' | 'CALENDAR'>('OVERVIEW');
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const activeAccount = accounts.find(a => a.id === activeAccountId);

  const stats = useMemo(() => {
    // Only consider executable trades for stats 
    const execTrades = trades.filter(t => t.status !== 'MISSED' && t.status !== 'CANCELED');
    const totalTrades = execTrades.length;
    const wins = execTrades.filter(t => t.status === 'WIN').length;
    const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
    
    const grossProfit = execTrades.filter(t => (t.netPnl || 0) > 0).reduce((acc, t) => acc + (t.netPnl || 0), 0);
    const grossLoss = execTrades.filter(t => (t.netPnl || 0) < 0).reduce((acc, t) => acc + Math.abs((t.netPnl || 0)), 0);
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : (grossProfit > 0 ? Number.POSITIVE_INFINITY : 0);
    
    const totalPnl = execTrades.reduce((acc, t) => acc + (t.netPnl || 0), 0);
    const totalRR = execTrades.reduce((acc, t) => acc + (t.rr || 0), 0);

    // Calculate equity curve
    let currentEquity = activeAccount ? activeAccount.initialBalance : 10000;
    const sortedTrades = [...execTrades].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    const equityData = [{ name: 'Start', equity: currentEquity }];
    sortedTrades.forEach((t, i) => {
      currentEquity += (t.netPnl || 0);
      equityData.push({ name: `T${i + 1}`, equity: currentEquity });
    });

    // Deep Analysis Data Generation
    const groupBy = (keyFn: (t: Trade) => string) => {
      const groups: Record<string, { wins: number; total: number; pnl: number }> = {};
      execTrades.forEach(t => {
        const k = keyFn(t);
        if (!k) return;
        if (!groups[k]) groups[k] = { wins: 0, total: 0, pnl: 0 };
        groups[k].total += 1;
        if (t.status === 'WIN') groups[k].wins += 1;
        groups[k].pnl += (t.netPnl || 0);
      });
      return Object.entries(groups).map(([name, data]) => ({
        name,
        winRate: (data.wins / data.total) * 100,
        pnl: data.pnl,
        total: data.total
      })).sort((a, b) => b.pnl - a.pnl);
    };

    const byPair = groupBy(t => t.pair);
    const bySession = groupBy(t => t.session);
    
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const byDay = groupBy(t => dayNames[getDay(parseISO(t.date))]);
    
    const byHour = groupBy(t => {
      if(!t.entryTime) return '';
      const hour = parseInt(t.entryTime.split(':')[0]);
      return `${hour}:00`;
    });

    const byEmotion = groupBy(t => (t.emotions?.preTrade || '').toLowerCase().trim()).filter(e => e.name !== '');

    // Calendar Data Grid Generation
    const monthStart = startOfMonth(calendarMonth);
    const daysInM = getDaysInMonth(monthStart);
    const startDayOfWeek = getDay(monthStart); // 0 = Sunday
    
    const calendarGrid = [];
    for (let i = 0; i < startDayOfWeek; i++) {
       calendarGrid.push(null);
    }
    
    for (let i = 1; i <= daysInM; i++) {
        const dDate = new Date(monthStart.getFullYear(), monthStart.getMonth(), i);
        const df = format(dDate, 'yyyy-MM-dd');
        const dayTrades = trades.filter(t => t.date === df);
        const dayPnl = dayTrades.reduce((acc, t) => acc + (t.netPnl || 0), 0);
        const dayWins = dayTrades.filter(t => t.status === 'WIN').length;
        const dayLosses = dayTrades.filter(t => t.status === 'LOSS').length;
        const dayBE = dayTrades.filter(t => t.status === 'BREAK_EVEN').length;
        
        calendarGrid.push({
           date: i,
           fullDate: df,
           trades: dayTrades.length,
           pnl: dayPnl,
           wins: dayWins,
           losses: dayLosses,
           be: dayBE,
        });
    }

    return { 
      totalTrades, winRate, profitFactor, totalPnl, equityData, totalRR,
      byPair, bySession, byDay, byHour, byEmotion, calendarGrid
    };
  }, [trades, activeAccount, calendarMonth]);
  

  const renderBarChart = (data: any[], title: string, dataKey: string, formatter: (val: any) => string) => (
    <div className="glass-panel p-6 flex flex-col h-72">
       <h3 className="text-xs uppercase tracking-wider text-secondary mb-4 font-medium">{title}</h3>
       <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-surface-border)" />
             <XAxis dataKey="name" stroke="var(--color-secondary)" fontSize={10} tickLine={false} axisLine={false} />
             <YAxis stroke="var(--color-secondary)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={formatter} />
             <Tooltip 
               cursor={{ fill: 'var(--color-surface-hover)' }}
               contentStyle={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-surface-border)', borderRadius: '8px', fontSize: '12px' }}
             />
             <Bar dataKey={dataKey} radius={[4, 4, 0, 0]}>
               {data.map((entry, index) => (
                 <Cell key={`cell-${index}`} fill={entry[dataKey] >= 0 ? 'var(--color-profit)' : 'var(--color-loss)'} />
               ))}
             </Bar>
          </BarChart>
       </ResponsiveContainer>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-light tracking-tight mb-2">Performance Center</h1>
          <p className="text-secondary text-sm">Advanced statistical breakdown across multiple timeframes and factors.</p>
        </div>
        
        <div className="flex bg-surface-hover border border-surface-border rounded-lg p-1">
           {['OVERVIEW', 'DEEP_DIVE', 'CALENDAR'].map(mode => (
             <button 
               key={mode} 
               onClick={() => setViewMode(mode as any)}
               className={cn("px-4 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer", viewMode === mode ? 'bg-surface text-primary shadow-sm' : 'text-secondary hover:text-primary')}
             >
                {mode.replace('_', ' ')}
             </button>
           ))}
        </div>
      </div>

      {viewMode === 'OVERVIEW' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <MetricCard 
              title="Net PnL" 
              value={`$${stats.totalPnl.toLocaleString()}`} 
              trend={stats.totalPnl >= 0 ? 'up' : 'down'}
              subValue={stats.totalPnl >= 0 ? 'Profit' : 'Loss'}
              icon={<TrendingUp className="w-5 h-5" />}
              delay={0.1}
            />
            <MetricCard 
              title="Total R:R" 
              value={`${stats.totalRR.toFixed(1)}R`} 
              icon={<Crosshair className="w-5 h-5" />}
              delay={0.15}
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
              title="Executions" 
              value={stats.totalTrades} 
              icon={<Activity className="w-5 h-5" />}
              delay={0.4}
            />
          </div>

          <div className="glass-panel p-6 h-[400px]">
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
          </div>
        </motion.div>
      )}

      {viewMode === 'DEEP_DIVE' && (
         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               {renderBarChart(stats.byPair, 'PnL By Pair', 'pnl', v => `$${v}`)}
               {renderBarChart(stats.byDay, 'Win Rate by Day of Week', 'winRate', v => `${v}%`)}
               {renderBarChart(stats.bySession, 'PnL By Session', 'pnl', v => `$${v}`)}
               {renderBarChart(stats.byHour, 'PnL By Hour of Day (Entry)', 'pnl', v => `$${v}`)}
            </div>
            
            <div className="glass-panel p-6 border-l-2 border-l-accent">
               <h3 className="text-sm font-medium uppercase tracking-wider text-primary mb-4">Emotional Performance Edge</h3>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {stats.byEmotion.length > 0 ? stats.byEmotion.map((emo, i) => (
                    <div key={i} className="bg-surface-hover border border-surface-border rounded-lg p-4">
                      <p className="text-xs text-secondary uppercase font-bold mb-1">{emo.name}</p>
                      <p className={cn("text-lg font-mono font-medium", emo.pnl >= 0 ? "text-profit" : "text-loss")}>${emo.pnl}</p>
                      <p className="text-[10px] text-tertiary">{emo.winRate.toFixed(1)}% WR | {emo.total} Trades</p>
                    </div>
                  )) : (
                    <p className="text-sm text-secondary col-span-full">No emotional data actively logged yet.</p>
                  )}
               </div>
            </div>
         </motion.div>
      )}

      {viewMode === 'CALENDAR' && (
         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="glass-panel p-6">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-medium text-primary flex items-center gap-2"><CalendarIcon className="w-5 h-5 text-accent"/> {format(calendarMonth, 'MMMM yyyy')} Heatmap</h3>
                  <div className="flex gap-2">
                     <button onClick={() => setCalendarMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))} className="px-3 py-1 bg-surface-hover border border-surface-border rounded text-sm text-secondary hover:text-primary">&larr; Prev</button>
                     <button onClick={() => setCalendarMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))} className="px-3 py-1 bg-surface-hover border border-surface-border rounded text-sm text-secondary hover:text-primary">Next &rarr;</button>
                  </div>
               </div>
               
               <div className="grid grid-cols-7 gap-2 mb-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                     <div key={d} className="text-[10px] uppercase text-secondary font-bold text-center py-2">{d}</div>
                  ))}
               </div>
               
               <div className="grid grid-cols-7 gap-2">
                  {stats.calendarGrid.map((day, i) => {
                     if (!day) return <div key={`empty-${i}`} className="min-h-[100px] bg-transparent opacity-5" />;
                     
                     const isProfitable = day.pnl > 0;
                     const isLoss = day.pnl < 0;
                     const bgClass = day.trades === 0 ? 'bg-surface-hover/30 border-dashed border-surface-border' : (isProfitable ? 'bg-profit/10 border-profit/30' : isLoss ? 'bg-loss/10 border-loss/30' : 'bg-secondary/10 border-secondary/30');
                     
                     return (
                        <div key={`day-${i}`} className={cn("min-h-[100px] border rounded-lg p-2 flex flex-col transition-colors hover:border-accent group", bgClass)}>
                           <div className="text-secondary text-xs mb-1 font-medium group-hover:text-primary transition-colors">{day.date}</div>
                           {day.trades > 0 ? (
                             <div className="mt-auto flex flex-col gap-1 text-[10px] font-mono">
                               <span className={cn("font-bold text-lg leading-none", isProfitable ? 'text-profit' : isLoss ? 'text-loss' : 'text-primary')}>
                                  {isProfitable ? '+' : ''}${day.pnl}
                               </span>
                               <div className="flex gap-1 flex-wrap mt-1">
                                  {day.wins > 0 && <span className="text-profit">W:{day.wins}</span>}
                                  {day.losses > 0 && <span className="text-loss">L:{day.losses}</span>}
                                  {day.be > 0 && <span className="text-secondary">BE:{day.be}</span>}
                               </div>
                             </div>
                           ) : (
                             <div className="mt-auto opacity-0 group-hover:opacity-100 transition-opacity text-[9px] text-tertiary">No Data</div>
                           )}
                        </div>
                     )
                  })}
               </div>
            </div>
         </motion.div>
      )}
    </div>
  );
}
