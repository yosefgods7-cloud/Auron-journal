import React from 'react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
  delay?: number;
}

export function MetricCard({ title, value, subValue, trend, icon, delay = 0 }: MetricCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-panel p-5 relative overflow-hidden group"
    >
      <div className="flex justify-between items-start mb-2">
        <p className="text-[11px] text-secondary uppercase tracking-wider">{title}</p>
        {icon && <div className="text-secondary group-hover:text-accent transition-colors">{icon}</div>}
      </div>
      
      <div className="flex flex-col gap-1">
        <span className="text-3xl font-light text-primary">{value}</span>
        {subValue && (
          <p className={cn(
            "text-[10px]",
             trend === 'up' && "text-profit",
             trend === 'down' && "text-loss",
             trend === 'neutral' && "text-secondary"
          )}>
            {trend === 'up' && "+"}{subValue} vs last week
          </p>
        )}
      </div>

    </motion.div>
  );
}
