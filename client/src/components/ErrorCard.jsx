import React from 'react';
import { ShieldAlert, RefreshCw, LogOut } from 'lucide-react';
import Button from './Button';

const ErrorCard = ({ 
  message, 
  errorType = 'generic', // 'unsupported' | 'busy' | 'blocked' | 'generic'
  onRetry,
  onReset
}) => {
  return (
    <div className="glass-panel border border-danger/30 bg-danger/5 rounded-2xl p-6 text-center max-w-sm mx-auto space-y-5 animate-fade-in shadow-2xl">
      <div className="flex justify-center">
        <div className="p-3.5 rounded-full bg-danger/10 border border-danger/25 text-danger animate-bounce">
          <ShieldAlert className="w-8 h-8" />
        </div>
      </div>

      <div>
        <span className="text-[10px] font-bold font-mono text-danger uppercase tracking-widest bg-danger/15 px-2 py-0.5 rounded">
          DECODE / HARDWARE FAULT
        </span>
        <h3 className="text-base font-bold text-white mt-3">
          {errorType === 'unsupported' 
            ? 'Browser Engine Unsupported' 
            : 'Operational Execution Error'}
        </h3>
        <p className="text-slate-400 text-xs mt-1.5 leading-relaxed font-mono">
          {message || 'The QR scanning engine encountered an unhandled exception or stream collision.'}
        </p>
      </div>

      <div className="flex justify-center gap-3 pt-2">
        {onReset && (
          <Button variant="outline" size="sm" onClick={onReset} icon={LogOut}>
            Reset
          </Button>
        )}
        
        {onRetry && (
          <Button variant="danger" size="sm" onClick={onRetry} icon={RefreshCw}>
            Retry Operation
          </Button>
        )}
      </div>
    </div>
  );
};

export default ErrorCard;
