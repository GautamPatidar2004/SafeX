import React, { useState } from 'react';
import { 
  Globe, 
  Copy, 
  Check, 
  ShieldCheck, 
  RefreshCw, 
  X, 
  Lock, 
  AlertTriangle 
} from 'lucide-react';
import Button from './Button';

const URLPreviewCard = ({ 
  url, 
  onScanAgain, 
  onCancel,
  onAnalyze
}) => {
  const [copied, setCopied] = useState(false);
  const [analysisMsg, setAnalysisMsg] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  // Extract domain name and protocol
  let domain = 'unknown';
  let protocol = 'unknown';
  let isHttps = false;
  
  try {
    const parsedUrl = new URL(url);
    domain = parsedUrl.hostname;
    protocol = parsedUrl.protocol.replace(':', '');
    isHttps = parsedUrl.protocol === 'https:';
  } catch (e) {
    domain = url;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleAnalyze = async () => {
    if (onAnalyze) {
      setAnalyzing(true);
      setAnalysisMsg('');
      try {
        await onAnalyze(url);
      } catch (err) {
        setAnalysisMsg(err.message || 'Heuristics scanner failed to connect.');
        setTimeout(() => setAnalysisMsg(''), 4000);
      } finally {
        setAnalyzing(false);
      }
    } else {
      setAnalysisMsg('Security Analysis will be available in Phase 3.');
      setTimeout(() => setAnalysisMsg(''), 4000);
    }
  };

  // Google Favicon API
  const faviconUrl = `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;

  return (
    <div className="glass-panel border border-slate-800 rounded-2xl p-6 w-full max-w-xl mx-auto shadow-2xl relative overflow-hidden animate-fade-in">
      {/* Decorative accent background glows */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-2xl pointer-events-none" />

      <div className="flex flex-col items-center text-center space-y-5">
        {/* Favicon & Logo Header */}
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700/50 flex items-center justify-center p-3 shadow-inner">
            <img 
              src={faviconUrl} 
              alt="favicon" 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = ''; // Clear image to show fallback icon
              }}
              className="w-10 h-10 object-contain rounded"
              style={{ display: 'block' }}
            />
            {/* Fallback Globe Icon when image fails */}
            <Globe className="w-10 h-10 text-slate-500 absolute pointer-events-none -z-10" />
          </div>
          <div className="absolute -bottom-1 -right-1 p-1 rounded-md bg-slate-800 border border-slate-700 text-accent">
            <Globe className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Title */}
        <div>
          <span className="text-[10px] font-bold font-mono text-accent uppercase tracking-widest bg-accent/10 px-2 py-0.5 rounded">
            URL REDIRECT PROFILE
          </span>
          <h3 className="text-lg font-bold text-white mt-2">Scan Pre-Verification Card</h3>
        </div>

        {/* URL Profile Grid */}
        <div className="w-full bg-slate-900/60 border border-slate-850 rounded-xl p-4 text-left space-y-3 font-mono text-xs">
          <div className="border-b border-slate-850 pb-2.5">
            <span className="text-slate-500 block mb-1">Target Address</span>
            <p className="text-slate-200 break-all font-semibold select-all text-xs">{url}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-slate-500 block mb-0.5">Domain</span>
              <p className="text-white truncate font-semibold">{domain}</p>
            </div>
            <div>
              <span className="text-slate-500 block mb-0.5">Protocol</span>
              <p className={`font-semibold flex items-center gap-1 ${isHttps ? 'text-success' : 'text-warning font-bold'}`}>
                {isHttps ? <Lock className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                {protocol.toUpperCase()}
              </p>
            </div>
            <div>
              <span className="text-slate-500 block mb-0.5">URL Length</span>
              <p className="text-slate-300 font-semibold">{url.length} characters</p>
            </div>
            <div>
              <span className="text-slate-500 block mb-0.5">Type</span>
              <p className="text-slate-300 font-semibold">Website Link</p>
            </div>
          </div>
        </div>

        {/* Dynamic Analysis Toast Info */}
        {analysisMsg && (
          <div className="w-full p-3 rounded-lg bg-warning/10 border border-warning/20 text-warning text-xs font-semibold flex items-center justify-center gap-2 animate-pulse">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{analysisMsg}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="w-full pt-2 flex flex-col sm:flex-row gap-3">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={onCancel}
            disabled={analyzing}
            icon={X}
          >
            Cancel
          </Button>

          <Button 
            variant="secondary" 
            className="flex-1"
            onClick={handleCopy}
            disabled={analyzing}
            icon={copied ? Check : Copy}
          >
            {copied ? 'Copied' : 'Copy URL'}
          </Button>

          <Button 
            variant="primary" 
            className="flex-1"
            onClick={handleAnalyze}
            disabled={analyzing}
            icon={ShieldCheck}
          >
            {analyzing ? 'Analyzing...' : 'Analyze Security'}
          </Button>
        </div>

        <button 
          onClick={onScanAgain} 
          disabled={analyzing}
          className="text-xs font-semibold text-slate-400 hover:text-accent flex items-center gap-1.5 transition-colors pt-2 disabled:opacity-50"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Discard and Scan Again</span>
        </button>
      </div>
    </div>
  );
};

export default URLPreviewCard;
