import React from 'react';

const StatCard = ({
  title,
  value,
  icon: Icon,
  trend,
  trendType = 'neutral', // 'positive' | 'negative' | 'neutral'
  color = 'primary', // 'primary' | 'success' | 'warning' | 'danger' | 'accent'
}) => {
  const borderColors = {
    primary: 'border-primary/20 hover:border-primary/50',
    accent: 'border-accent/20 hover:border-accent/50',
    success: 'border-success/20 hover:border-success/50',
    warning: 'border-warning/20 hover:border-warning/50',
    danger: 'border-danger/20 hover:border-danger/50',
  };

  const iconColors = {
    primary: 'text-primary bg-primary/10',
    accent: 'text-accent bg-accent/10',
    success: 'text-success bg-success/10',
    warning: 'text-warning bg-warning/10',
    danger: 'text-danger bg-danger/10',
  };

  const trendColors = {
    positive: 'text-success bg-success/10',
    negative: 'text-danger bg-danger/10',
    neutral: 'text-slate-400 bg-slate-800/50',
  };

  return (
    <div className={`glass-panel glass-panel-hover p-6 rounded-xl border ${borderColors[color]} flex flex-col justify-between h-full`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-slate-400 text-sm font-medium tracking-wide">{title}</span>
        {Icon && (
          <div className={`p-2.5 rounded-lg ${iconColors[color]}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="flex items-end justify-between">
        <span className="text-3xl font-bold tracking-tight text-white">{value}</span>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${trendColors[trendType]}`}>
            {trend}
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;
