import React from 'react';
import Button from './Button';

const EmptyState = ({
  title,
  description,
  icon: Icon,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="glass-panel border border-slate-800 rounded-xl p-8 md:p-12 flex flex-col items-center justify-center text-center max-w-lg mx-auto">
      {Icon && (
        <div className="p-4 rounded-full bg-slate-800/50 border border-slate-700/50 text-slate-500 mb-6">
          <Icon className="w-10 h-10" />
        </div>
      )}
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-slate-400 text-sm mb-6 max-w-sm leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
