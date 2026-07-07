import React from 'react';
import { 
  Camera, 
  RefreshCw, 
  Pause, 
  StopCircle, 
  ShieldCheck, 
  ShieldAlert 
} from 'lucide-react';

const ScannerStatus = ({ status }) => {
  const configs = {
    'Camera Ready': {
      label: 'Camera Active',
      color: 'text-success bg-success/10 border-success/20',
      icon: Camera
    },
    'Scanning...': {
      label: 'Scanning Real-Time Feed',
      color: 'text-primary bg-primary/10 border-primary/20 animate-pulse',
      icon: RefreshCw
    },
    'QR Detected': {
      label: 'QR Pattern Decoded',
      color: 'text-accent bg-accent/10 border-accent/20',
      icon: ShieldCheck
    },
    'Paused': {
      label: 'Feed Suspended',
      color: 'text-warning bg-warning/10 border-warning/20',
      icon: Pause
    },
    'Stopped': {
      label: 'Camera Released',
      color: 'text-slate-400 bg-slate-800/40 border-slate-700/30',
      icon: StopCircle
    },
    'Error': {
      label: 'Scanner Exception',
      color: 'text-danger bg-danger/10 border-danger/20 animate-pulse',
      icon: ShieldAlert
    }
  };

  const current = configs[status] || {
    label: status,
    color: 'text-slate-400 bg-slate-800/40 border-slate-700/30',
    icon: Camera
  };

  const Icon = current.icon;

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono font-bold tracking-wide ${current.color} shadow-sm transition-all duration-300`}>
      <Icon className={`w-3.5 h-3.5 ${status === 'Scanning...' ? 'animate-spin' : ''}`} />
      <span>{current.label.toUpperCase()}</span>
    </div>
  );
};

export default ScannerStatus;
