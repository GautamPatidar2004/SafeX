import React from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Loader2, 
  Circle 
} from 'lucide-react';

const SecurityTimeline = ({ steps }) => {
  // Steps definitions
  const timelineSteps = [
    { key: 'qrScan', label: 'QR Barcode Scanned' },
    { key: 'urlExtract', label: 'Target URL Extracted' },
    { key: 'urlParse', label: 'URL Parameters Parsed' },
    { key: 'localAnalysis', label: 'Local Heuristics Audit' },
    { key: 'safeBrowsing', label: 'Google Safe Browsing Verification' },
    { key: 'virusTotal', label: 'VirusTotal Multi-Engine check' },
    { key: 'sslCheck', label: 'TLS Socket SSL Validation' },
    { key: 'domainInfo', label: 'WHOIS Registration Audit' },
    { key: 'aiExplanation', label: 'AI Explainer Report Compilation' }
  ];

  const getStepIcon = (state) => {
    switch (state) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-success shrink-0" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-danger shrink-0 animate-pulse" />;
      case 'skipped':
        return <AlertTriangle className="w-5 h-5 text-warning shrink-0" />;
      case 'loading':
        return <Loader2 className="w-5 h-5 text-accent animate-spin shrink-0" />;
      case 'pending':
      default:
        return <Circle className="w-5 h-5 text-slate-700 shrink-0" />;
    }
  };

  const getStepTextClass = (state) => {
    switch (state) {
      case 'completed':
        return 'text-slate-350 font-medium';
      case 'failed':
        return 'text-danger font-bold';
      case 'skipped':
        return 'text-slate-500 line-through';
      case 'loading':
        return 'text-white font-bold animate-pulse';
      case 'pending':
      default:
        return 'text-slate-600';
    }
  };

  return (
    <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-4">
      <h4 className="text-xs font-bold font-mono text-accent uppercase tracking-wider border-b border-slate-850 pb-2">
        Verification Sequence Timeline
      </h4>
      
      <div className="relative pl-6 space-y-4">
        {/* Timeline Connecting Line */}
        <div className="absolute left-2.5 top-2.5 bottom-2.5 w-px bg-slate-800" />

        {timelineSteps.map((step, idx) => {
          const state = (steps && steps[step.key]) || 'pending';
          return (
            <div key={step.key} className="flex items-center gap-3 relative z-10">
              {/* Dot Icon */}
              <div className="absolute -left-6 bg-secondary-dark rounded-full p-0.5">
                {getStepIcon(state)}
              </div>
              
              {/* Label */}
              <span className={`text-xs font-mono tracking-wide ${getStepTextClass(state)}`}>
                {step.label}
              </span>
              
              {/* State Pill */}
              {state !== 'pending' && (
                <span className={`text-[9px] font-bold font-mono uppercase px-1.5 py-0.5 rounded ml-auto ${
                  state === 'completed'
                    ? 'bg-success/10 text-success'
                    : state === 'failed'
                    ? 'bg-danger/15 text-danger'
                    : state === 'skipped'
                    ? 'bg-warning/10 text-warning'
                    : 'bg-primary/10 text-accent animate-pulse'
                }`}>
                  {state}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SecurityTimeline;
