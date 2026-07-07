import React from 'react';

const FeatureCard = ({
  title,
  description,
  icon: Icon,
  className = '',
}) => {
  return (
    <div className={`glass-panel glass-panel-hover p-6 rounded-xl border border-slate-800 hover:border-accent/30 flex flex-col items-start ${className}`}>
      {Icon && (
        <div className="p-3 rounded-lg bg-secondary-light border border-slate-700/50 text-accent mb-5 group-hover:text-primary transition-colors duration-300">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-lg font-bold text-white mb-2 tracking-wide">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    </div>
  );
};

export default FeatureCard;
