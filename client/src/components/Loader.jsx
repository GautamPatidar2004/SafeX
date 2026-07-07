import React from 'react';
import { Shield } from 'lucide-react';

const Loader = ({ 
  size = 'md', 
  text = 'Analyzing vulnerability vectors...',
  showShield = true 
}) => {
  const spinnerSizes = {
    sm: 'w-6 h-6 border-2',
    md: 'w-12 h-12 border-3',
    lg: 'w-18 h-18 border-4',
  };

  const containerSizes = {
    sm: 'p-2',
    md: 'p-6',
    lg: 'p-10',
  };

  return (
    <div className={`flex flex-col items-center justify-center text-center ${containerSizes[size]}`}>
      <div className="relative mb-4">
        {/* Outer rotating ring */}
        <div className={`animate-spin rounded-full border-t-primary border-r-transparent border-b-accent border-l-transparent ${spinnerSizes[size]}`}></div>
        
        {/* Inner static/pulsing Shield icon */}
        {showShield && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Shield className={`text-accent animate-pulse ${size === 'sm' ? 'w-3 h-3' : size === 'md' ? 'w-5 h-5' : 'w-8 h-8'}`} />
          </div>
        )}
      </div>
      
      {text && (
        <p className={`text-slate-400 font-medium tracking-wide animate-pulse ${size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-base'}`}>
          {text}
        </p>
      )}
    </div>
  );
};

export default Loader;
