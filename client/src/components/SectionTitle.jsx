import React from 'react';

const SectionTitle = ({
  title,
  subtitle,
  className = '',
}) => {
  return (
    <div className={`mb-6 ${className}`}>
      <h2 className="text-lg md:text-xl font-bold text-white tracking-wide">{title}</h2>
      {subtitle && <p className="text-slate-400 text-xs mt-0.5">{subtitle}</p>}
    </div>
  );
};

export default SectionTitle;
