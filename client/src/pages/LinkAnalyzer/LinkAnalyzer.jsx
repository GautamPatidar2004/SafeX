import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  AlertTriangle, 
  Copy, 
  Check, 
  FileText,
  ShieldAlert,
  Lock,
  Terminal,
  Brain,
  Lightbulb,
  CheckCircle2,
  HelpCircle,
  FileDown,
  ExternalLink,
  Flame,
  Globe,
  Link2,
  RefreshCw
} from 'lucide-react';

import PageHeader from '../../components/PageHeader';
import Button from '../../components/Button';
import RiskGauge from '../../components/RiskGauge';
import SecurityTimeline from '../../components/SecurityTimeline';
import Loader from '../../components/Loader';
import { exportPdfReport } from '../../utils/pdfGenerator';
import demoDataset from '../../utils/demoDataset.json';

// API & Global Context Imports
import { scanUrlEndpoint } from '../../services/api';
import { useSecurity } from '../../context/SecurityContext';

const LinkAnalyzer = () => {
  const { addScan, demoMode, setDemoMode } = useSecurity();

  const [urlInput, setUrlInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('Checking Security...');
  const [error, setError] = useState(null);

  // Decoded QR/Link trackers
  const [decodedText, setDecodedText] = useState('');
  
  // Unified Real-Time Threat Analysis States
  const [analysisResult, setAnalysisResult] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [modalTab, setModalTab] = useState('ai');
  const [showOverrideConfirm, setShowOverrideConfirm] = useState(false);
  const [understandRiskChecked, setUnderstandRiskChecked] = useState(false);

  // Copied State Trackers
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  // Dynamic Timeline steps tracker
  const [timelineSteps, setTimelineSteps] = useState({
    qrScan: 'completed',
    urlExtract: 'completed',
    urlParse: 'pending',
    localAnalysis: 'pending',
    safeBrowsing: 'pending',
    virusTotal: 'pending',
    sslCheck: 'pending',
    domainInfo: 'pending',
    aiExplanation: 'pending'
  });

  const resetTimeline = () => {
    setTimelineSteps({
      qrScan: 'completed',
      urlExtract: 'completed',
      urlParse: 'pending',
      localAnalysis: 'pending',
      safeBrowsing: 'pending',
      virusTotal: 'pending',
      sslCheck: 'pending',
      domainInfo: 'pending',
      aiExplanation: 'pending'
    });
  };

  const handleCopyText = async (text, setCopiedState) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState(true);
      setTimeout(() => setCopiedState(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Threat verification sequence
  const handleAnalyzeUrl = async (e) => {
    if (e) e.preventDefault();
    if (!urlInput.trim()) return;

    let targetUrl = urlInput.trim();
    // Normalize URL
    if (!targetUrl.toLowerCase().startsWith('http://') && !targetUrl.toLowerCase().startsWith('https://')) {
      targetUrl = 'https://' + targetUrl;
    }

    // Basic structural URL validation
    try {
      new URL(targetUrl);
    } catch (_) {
      setError('Please enter a valid URL (e.g., example.com or https://example.com)');
      return;
    }

    setIsScanning(true);
    setAnalysisLoading(true);
    setError(null);
    setAnalysisResult(null);
    setAiResult(null);
    setShowOverrideConfirm(false);
    setUnderstandRiskChecked(false);
    setDecodedText(targetUrl);
    resetTimeline();

    setTimelineSteps(prev => ({
      ...prev,
      urlParse: 'loading'
    }));

    const steps = [
      'Parsing URL Parameters...',
      'Running Local Heuristics Audit...',
      'Verifying Google Safe Browsing...',
      'Checking VirusTotal Multi-Engine...',
      'Validating TLS/SSL Certificate...',
      'Auditing WHOIS Registration Age...',
      'Compiling AI Explainer Report...'
    ];

    let stepIdx = 0;
    setLoadingStep(steps[0]);
    
    const progressTimer = setInterval(() => {
      if (stepIdx < steps.length - 1) {
        stepIdx++;
        setLoadingStep(steps[stepIdx]);
      }
    }, 400);

    // CASE 1: OFFLINE DEMO SIMULATION
    if (demoMode) {
      await new Promise(resolve => setTimeout(resolve, 3000));
      clearInterval(progressTimer);
      
      const lowercaseUrl = targetUrl.toLowerCase();
      let matchedCase = demoDataset.find(item => lowercaseUrl.includes(item.trigger));

      if (!matchedCase) {
        // Find default or use safe
        matchedCase = demoDataset.find(item => item.trigger === 'safe') || demoDataset[0];
      }

      let cleanHostname = 'unknown-host';
      try {
        cleanHostname = new URL(targetUrl).hostname;
      } catch (_) {
        cleanHostname = targetUrl;
      }

      const mockAnalysis = {
        ...matchedCase.analysis,
        url: targetUrl,
        domain: cleanHostname
      };
      const mockAi = { ...matchedCase.ai };

      setAnalysisResult(mockAnalysis);
      setAiResult(mockAi);

      setTimelineSteps({
        qrScan: 'completed',
        urlExtract: 'completed',
        urlParse: 'completed',
        localAnalysis: mockAnalysis.localAnalysis.reasons.length > 0 ? 'failed' : 'completed',
        safeBrowsing: mockAnalysis.googleSafeBrowsing.isSafe ? 'completed' : 'failed',
        virusTotal: mockAnalysis.virusTotal.isSafe ? 'completed' : 'failed',
        sslCheck: mockAnalysis.ssl.valid ? 'completed' : 'failed',
        domainInfo: (mockAnalysis.domainInfo.domainAgeDays && mockAnalysis.domainInfo.domainAgeDays > 30) ? 'completed' : 'failed',
        aiExplanation: 'completed'
      });

      addScan({
        url: mockAnalysis.url,
        riskScore: mockAnalysis.riskScore,
        status: mockAnalysis.riskLevel,
        threatType: mockAnalysis.reasons[0] || 'Clean Profile Verification',
        engineMatches: 'Demo Mode Simulation',
        analysis: mockAi.recommendation
      });

      setAnalysisLoading(false);
      return;
    }

    // CASE 2: LIVE API REDIRECT RESOLUTION & SCAN
    try {
      setTimelineSteps(prev => ({ 
        ...prev, 
        urlParse: 'completed', 
        localAnalysis: 'loading' 
      }));

      // Small delay to make transition feel natural
      await new Promise(resolve => setTimeout(resolve, 500));

      const response = await scanUrlEndpoint(targetUrl);
      clearInterval(progressTimer);
      
      if (response && response.success) {
        setAnalysisResult(response.analysis);
        setAiResult(response.ai);

        const data = response.analysis;
        
        setTimelineSteps({
          qrScan: 'completed',
          urlExtract: 'completed',
          urlParse: 'completed',
          localAnalysis: data?.localAnalysis?.reasons?.length > 0 ? 'failed' : 'completed',
          safeBrowsing: data?.googleSafeBrowsing?.status === 'unavailable' 
            ? 'skipped' 
            : data?.googleSafeBrowsing?.isSafe ? 'completed' : 'failed',
          virusTotal: data?.virusTotal?.status === 'unavailable'
            ? 'skipped'
            : data?.virusTotal?.isSafe ? 'completed' : 'failed',
          sslCheck: data?.ssl?.status === 'unavailable' || data?.ssl?.error
            ? 'skipped'
            : data?.ssl?.valid ? 'completed' : 'failed',
          domainInfo: data?.domainInfo?.status === 'unavailable'
            ? 'skipped'
            : (data?.domainInfo?.domainAgeDays && data?.domainInfo.domainAgeDays > 30) ? 'completed' : 'failed',
          aiExplanation: response.ai ? 'completed' : 'failed'
        });

        addScan({
          url: response.analysis.url,
          riskScore: response.analysis.riskScore,
          status: response.analysis.riskLevel,
          threatType: response.analysis.reasons.length > 0 
            ? response.analysis.reasons[0] 
            : 'Standard Profile Verification',
          engineMatches: response.analysis.googleSafeBrowsing?.isSafe === false 
            ? 'Safe Browsing Alert' 
            : response.analysis.virusTotal?.maliciousCount > 0
            ? `${response.analysis.virusTotal.maliciousCount} VT engines`
            : 'Heuristics Valid',
          analysis: response.ai?.recommendation || response.analysis.recommendation
        });
      } else {
        throw new Error('API server returned unsuccessful status.');
      }
    } catch (err) {
      clearInterval(progressTimer);
      console.error('[LinkAnalyzer] Live Scan error:', err);
      const apiErr = err.response?.data?.error?.message || err.message || 'Security Analysis server is offline.';
      
      setTimelineSteps(prev => ({
        ...prev,
        urlParse: 'failed',
        localAnalysis: 'failed',
        safeBrowsing: 'skipped',
        virusTotal: 'skipped',
        sslCheck: 'skipped',
        domainInfo: 'skipped',
        aiExplanation: 'failed'
      }));

      setError(`Vulnerability scan aborted: ${apiErr}`);
      setIsScanning(false);
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleResetScan = () => {
    setUrlInput('');
    setIsScanning(false);
    setAnalysisResult(null);
    setAiResult(null);
    setError(null);
    resetTimeline();
  };

  const handleDownloadPdf = () => {
    if (analysisResult) {
      exportPdfReport(analysisResult, aiResult);
    }
  };

  const getConfidenceColor = (score) => {
    if (score < 50) return 'bg-danger';
    if (score < 80) return 'bg-warning';
    return 'bg-success';
  };

  const getStatusBadge = (riskLevel) => {
    const uppercaseLevel = riskLevel ? riskLevel.toUpperCase() : 'UNKNOWN';
    if (uppercaseLevel === 'SAFE') {
      return (
        <span className="px-3 py-1.5 text-xs font-bold rounded-full bg-success/15 text-success border border-success/30 uppercase tracking-wider font-mono">
          Safe
        </span>
      );
    }
    if (uppercaseLevel === 'SUSPICIOUS') {
      return (
        <span className="px-3 py-1.5 text-xs font-bold rounded-full bg-warning/15 text-warning border border-warning/30 uppercase tracking-wider font-mono">
          Suspicious
        </span>
      );
    }
    return (
      <span className="px-3 py-1.5 text-xs font-bold rounded-full bg-danger/15 text-danger border border-danger/30 animate-pulse uppercase tracking-wider font-mono">
        Malicious
      </span>
    );
  };

  const getAiColorClasses = (rec) => {
    const norm = rec ? rec.toLowerCase() : '';
    if (norm.includes('safe')) {
      return {
        border: 'border-success/20',
        bg: 'bg-success/5',
        text: 'text-success',
        iconColor: 'text-success'
      };
    }
    if (norm.includes('caution')) {
      return {
        border: 'border-warning/20',
        bg: 'bg-warning/5',
        text: 'text-warning',
        iconColor: 'text-warning'
      };
    }
    return {
      border: 'border-danger/20',
      bg: 'bg-danger/10',
      text: 'text-danger',
      iconColor: 'text-danger'
    };
  };

  const aiStyle = aiResult ? getAiColorClasses(aiResult.recommendation) : {};

  // Formats full risk text reports
  const getFormattedThreatReportText = () => {
    if (!analysisResult) return '';
    return `SafeQR Security Scan Audit Report
----------------------------------------
Scanned URL: ${analysisResult.url}
Risk Score: ${analysisResult.riskScore}/100
Risk Level: ${analysisResult.riskLevel}
Confidence: ${analysisResult.confidence}%
AI Verdict: ${aiResult?.recommendation || 'N/A'}
AI Summary: ${aiResult?.summary || 'N/A'}
Heuristic Reasons:
${analysisResult.reasons.map(r => ` - ${r}`).join('\n')}
----------------------------------------
Secured by SafeQR Scanner Engine.`;
  };

  // Safe opening handler with confirmation triggers
  const handleOpenWebsite = () => {
    if (!analysisResult) return;
    const isMalicious = analysisResult.riskLevel?.toUpperCase() === 'MALICIOUS' || analysisResult.riskLevel?.toUpperCase() === 'HIGH RISK';
    
    if (isMalicious) {
      setShowOverrideConfirm(true);
    } else {
      window.open(analysisResult.url, '_blank', 'noopener,noreferrer');
    }
  };

  const executeRiskOverride = () => {
    if (understandRiskChecked && analysisResult) {
      window.open(analysisResult.url, '_blank', 'noopener,noreferrer');
      setShowOverrideConfirm(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <PageHeader 
        title="Link Security Analyzer" 
        subtitle="Input any website address directly to dissect threat metrics, inspect SSL configurations, and view AI risk summaries."
      />

      {/* INPUT SCREEN */}
      {!isScanning && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
          {/* Main Search Input Form (Col 8) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="glass-panel border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-44 h-44 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
              
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <Link2 className="w-5 h-5 text-accent" />
                Analyze New Destination Link
              </h3>

              <form onSubmit={handleAnalyzeUrl} className="space-y-4">
                <div className="relative flex items-center bg-slate-950/60 border border-slate-800 rounded-xl overflow-hidden focus-within:border-accent/40 focus-within:ring-1 focus-within:ring-accent/40 transition-all">
                  <div className="pl-4 text-slate-500 pointer-events-none shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="Enter link (e.g. google.com, paypal-security-update.com)..."
                    className="w-full bg-transparent border-0 px-4 py-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-0"
                    disabled={analysisLoading}
                  />
                  <div className="pr-3 shrink-0">
                    <Button 
                      variant="primary" 
                      type="submit"
                      disabled={!urlInput.trim() || analysisLoading}
                    >
                      Analyze Link
                    </Button>
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </form>

              {/* Demo Mode Triggers Quick Access */}
              {demoMode && (
                <div className="mt-8 pt-6 border-t border-slate-850 space-y-3">
                  <span className="text-[10px] font-extrabold font-mono text-slate-400 uppercase tracking-widest block">
                    Quick Test Simulation Links
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button 
                      onClick={() => { setUrlInput("google.com"); }}
                      className="p-2 bg-slate-900/60 hover:bg-slate-850 border border-slate-800 hover:border-success/30 rounded-lg text-success font-mono text-[11px] font-bold text-left transition-colors flex items-center justify-between"
                    >
                      <span>Safe Web Check</span>
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    </button>
                    <button 
                      onClick={() => { setUrlInput("paypal-security-update.com/login"); }}
                      className="p-2 bg-slate-900/60 hover:bg-slate-850 border border-slate-800 hover:border-danger/30 rounded-lg text-danger font-mono text-[11px] font-bold text-left transition-colors flex items-center justify-between"
                    >
                      <span>PayPal Phish Portal</span>
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    </button>
                    <button 
                      onClick={() => { setUrlInput("malicious-zip-download-server.net/updater.exe"); }}
                      className="p-2 bg-slate-900/60 hover:bg-slate-850 border border-slate-800 hover:border-danger/30 rounded-lg text-danger font-mono text-[11px] font-bold text-left transition-colors flex items-center justify-between"
                    >
                      <span>Executable Malware</span>
                      <Flame className="w-3.5 h-3.5 shrink-0" />
                    </button>
                    <button 
                      onClick={() => { setUrlInput("bit.ly/secure-redirect-mvp"); }}
                      className="p-2 bg-slate-900/60 hover:bg-slate-850 border border-slate-800 hover:border-warning/30 rounded-lg text-warning font-mono text-[11px] font-bold text-left transition-colors flex items-center justify-between"
                    >
                      <span>Concealed Redirect</span>
                      <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                    </button>
                    <button 
                      onClick={() => { setUrlInput("free-crypto-giveaway-airdrop.xyz"); }}
                      className="p-2 bg-slate-900/60 hover:bg-slate-850 border border-slate-800 hover:border-warning/30 rounded-lg text-warning font-mono text-[11px] font-bold text-left transition-colors flex items-center justify-between"
                    >
                      <span>Suspicious Crypto XYZ</span>
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    </button>
                    <button 
                      onClick={() => { setUrlInput("http://unencrypted-insecure-portal.com"); }}
                      className="p-2 bg-slate-900/60 hover:bg-slate-850 border border-slate-800 hover:border-slate-500 rounded-lg text-slate-350 font-mono text-[11px] font-bold text-left transition-colors flex items-center justify-between"
                    >
                      <span>Unencrypted HTTP</span>
                      <Terminal className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Informational card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-panel border border-slate-800 rounded-xl p-5 flex gap-4 text-xs leading-relaxed text-slate-400">
                <div className="p-2 rounded-lg bg-accent/10 text-accent self-start shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-white block mb-0.5">Redirect Containment Sandbox</span>
                  Analyze links safely. The scan runs isolated HTTP network requests on the server rather than requesting content inside your local browser page, maintaining absolute privacy.
                </div>
              </div>
              
              <div className="glass-panel border border-slate-800 rounded-xl p-5 flex gap-4 text-xs leading-relaxed text-slate-400">
                <div className="p-2 rounded-lg bg-accent/10 text-accent self-start shrink-0">
                  <Brain className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-white block mb-0.5">Threat Engines Integration</span>
                  Calculates a unified threat rating using SSL certificate lifetimes, brand similarity spoof indicators, Alexa popularity rankings, Google Safe Browsing APIs, and VirusTotal checks.
                </div>
              </div>
            </div>
          </div>

          {/* Right side settings panel (Col 4) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Demo Settings Card */}
            <div className="glass-panel border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-bold text-white mb-3 tracking-wider uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-2">
                <Flame className="w-4 h-4 text-warning" />
                Demo Settings
              </h3>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
                Toggle **Demo Mode** to bypass active server APIs and simulate security threats using pre-defined local database patterns.
              </p>
              <div className="flex items-center justify-between p-3 bg-slate-900 border border-slate-805 rounded-xl">
                <span className="text-xs font-bold text-slate-300 font-mono">Simulate Off-Grid Scanner</span>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={demoMode}
                    onChange={(e) => setDemoMode(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-800 rounded-full peer peer-focus:ring-1 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary peer-checked:after:bg-accent" />
                </label>
              </div>
              {demoMode && (
                <div className="mt-3 p-2.5 rounded-lg bg-warning/5 border border-warning/15 text-[10px] text-warning font-mono">
                  * Triggers matching rules: any URL containing 'safe' checks clean, 'suspicious' returns warning, and 'paypal' returns a malicious phishing block.
                </div>
              )}
            </div>

            {/* Global telemetry quick check */}
            <div className="glass-panel border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-bold text-white mb-3 tracking-wider uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" />
                System Status
              </h3>
              <div className="space-y-3 font-mono text-xs text-slate-400">
                <div className="flex justify-between items-center">
                  <span>Audit Engine:</span>
                  <span className="text-success font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-success rounded-full animate-ping" />
                    ONLINE
                  </span>
                </div>
                <div className="flex justify-between items-center border-t border-slate-900 pt-2.5">
                  <span>Google Safe Browsing:</span>
                  <span className="text-slate-300">ACTIVE</span>
                </div>
                <div className="flex justify-between items-center border-t border-slate-900 pt-2.5">
                  <span>VirusTotal Sync:</span>
                  <span className="text-slate-300">CONNECTED</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SCANNING / PROGRESS LOADER SCREEN */}
      {isScanning && analysisLoading && (
        <div className="max-w-2xl mx-auto py-12 space-y-8 animate-fade-in">
          <div className="text-center space-y-3">
            <Loader text={loadingStep} size="lg" />
            <p className="text-slate-400 text-xs font-mono">
              Analyzing link: <span className="text-accent font-semibold break-all">{decodedText}</span>
            </p>
          </div>
          <SecurityTimeline steps={timelineSteps} />
        </div>
      )}

      {/* RESULTS DISPLAY SCREEN */}
      {isScanning && !analysisLoading && analysisResult && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Action Header Card */}
          <div className="glass-panel border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-950/20 rounded-full blur-xl pointer-events-none" />
            
            <div className="space-y-1.5 truncate max-w-xl">
              <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest block">
                Audited Address Location
              </span>
              <p className="text-xs text-white font-mono truncate select-all">{analysisResult.url}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0 w-full sm:w-auto justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleCopyText(analysisResult.url, setCopiedUrl)}
                icon={copiedUrl ? Check : Copy}
                className="text-xs"
              >
                {copiedUrl ? 'Copied' : 'Copy URL'}
              </Button>
              {getStatusBadge(analysisResult.riskLevel)}
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetScan}
                icon={RefreshCw}
                className="text-xs"
              >
                Reset / New Scan
              </Button>
            </div>
          </div>

          {/* Malicious Unsafe Warning Banner */}
          {(analysisResult.riskLevel?.toUpperCase() === 'MALICIOUS' || analysisResult.riskLevel?.toUpperCase() === 'HIGH RISK') && (
            <div className="p-4 rounded-xl bg-danger/15 border border-danger/45 flex gap-3 text-sm text-danger animate-fade-in shadow-lg">
              <ShieldAlert className="w-5 h-5 text-danger shrink-0 mt-0.5 animate-pulse" />
              <div className="space-y-1">
                <span className="font-extrabold block uppercase tracking-wider font-mono">This website appears unsafe.</span>
                <p className="text-xs text-slate-350 leading-relaxed">
                  SafeQR threat assessment cores flagged critical security violations. Live redirection has been blocked for safety. You must review findings and confirm acknowledgment before opening.
                </p>
              </div>
            </div>
          )}

          {/* TWO COLUMN RESULTS GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Risk Index & Security Actions (Col 4) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Threat Index Summary */}
              <div className="glass-panel border border-slate-800 rounded-xl p-5 flex flex-col items-center justify-center text-center">
                <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider block w-full text-left border-b border-slate-850 pb-2 mb-4">
                  Threat Index Summary
                </h4>
                <RiskGauge score={analysisResult.riskScore} size={150} />
              </div>

              {/* Confidence Progress Meter */}
              <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400 font-mono">Scan Confidence</span>
                  <span className="text-xs font-bold text-white font-mono">{analysisResult.confidence}%</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${getConfidenceColor(analysisResult.confidence)}`}
                    style={{ width: `${analysisResult.confidence}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 font-mono leading-normal">
                  Aggregation confidence index across all activated security modules.
                </p>
              </div>

              {/* Security Actions Card */}
              <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-4">
                <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider border-b border-slate-850 pb-2">
                  Action Panel
                </h4>

                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={handleDownloadPdf} 
                    icon={FileDown}
                  >
                    Download Audit PDF
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="w-full"
                    onClick={() => handleCopyText(getFormattedThreatReportText(), setCopiedReport)} 
                    icon={copiedReport ? Check : Copy}
                  >
                    {copiedReport ? 'Copied Details' : 'Copy Text Report'}
                  </Button>
                </div>

                <div className="border-t border-slate-850 pt-4 space-y-3">
                  {/* SAFE REDIRECT TRIGGER */}
                  {(analysisResult.riskLevel?.toUpperCase() === 'MALICIOUS' || analysisResult.riskLevel?.toUpperCase() === 'HIGH RISK') && (
                    <div className="space-y-3">
                      {/* Risk Override checkbox */}
                      <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-slate-350 p-2.5 rounded-lg bg-danger/5 border border-danger/10">
                        <input
                          type="checkbox"
                          checked={understandRiskChecked}
                          onChange={(e) => setUnderstandRiskChecked(e.target.checked)}
                          className="mt-0.5 rounded border-slate-800 text-danger focus:ring-danger bg-slate-950"
                        />
                        <span>I understand the cybersecurity risks and accept responsibility for visiting this link.</span>
                      </label>

                      {showOverrideConfirm ? (
                        <div className="space-y-2 animate-fade-in p-3 rounded-lg bg-slate-900 border border-slate-800">
                          <span className="text-[10px] font-bold text-danger font-mono block">FINAL SECURE WARNING</span>
                          <p className="text-[10px] text-slate-450 leading-relaxed">
                            Opening this link exposes you to malware downloads, spoofing, or theft of private details. Continue?
                          </p>
                          <div className="flex gap-2 pt-1">
                            <Button 
                              variant="danger" 
                              size="sm" 
                              className="flex-1 text-[11px]" 
                              onClick={executeRiskOverride}
                              disabled={!understandRiskChecked}
                            >
                              Yes, Bypass Blocks
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="flex-1 text-[11px]" 
                              onClick={() => setShowOverrideConfirm(false)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button 
                          variant="danger" 
                          className="w-full" 
                          onClick={handleOpenWebsite}
                          icon={ExternalLink}
                          disabled={!understandRiskChecked}
                        >
                          Bypass & Open Link
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Standard Safe Link Navigation */}
                  {analysisResult.riskLevel?.toUpperCase() !== 'MALICIOUS' && analysisResult.riskLevel?.toUpperCase() !== 'HIGH RISK' && (
                    <Button 
                      variant={analysisResult.riskLevel?.toUpperCase() === 'SUSPICIOUS' ? 'warning' : 'primary'}
                      className="w-full" 
                      onClick={handleOpenWebsite}
                      icon={ExternalLink}
                    >
                      {analysisResult.riskLevel?.toUpperCase() === 'SUSPICIOUS' ? 'Proceed with Caution' : 'Open Link Safely'}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: AI Explainer vs Technical Diagnostics Tabs (Col 8) */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Navigation Tab bar */}
              <div className="flex border-b border-slate-850 p-1 bg-slate-950/30 rounded-xl">
                <button
                  onClick={() => setModalTab('ai')}
                  className={`flex-1 py-3 rounded-lg text-xs font-bold font-mono tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                    modalTab === 'ai'
                      ? 'bg-primary text-white shadow-glow'
                      : 'text-slate-400 hover:bg-slate-900/60 hover:text-white'
                  }`}
                >
                  <Brain className="w-3.5 h-3.5" />
                  AI SAFETY VERDICT
                </button>
                <button
                  onClick={() => setModalTab('technical')}
                  className={`flex-1 py-3 rounded-lg text-xs font-bold font-mono tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                    modalTab === 'technical'
                      ? 'bg-primary text-white shadow-glow'
                      : 'text-slate-400 hover:bg-slate-900/60 hover:text-white'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  TECHNICAL TELEMETRY
                </button>
              </div>

              {/* TAB VIEWS */}
              {modalTab === 'ai' ? (
                /* AI SECURITY REPORT SECTION */
                <div className="space-y-6 animate-fade-in">
                  {aiResult ? (
                    <>
                      {/* Recommendation block */}
                      <div className={`p-5 rounded-xl border flex items-start gap-4 ${aiStyle.border} ${aiStyle.bg}`}>
                        <div className={`p-2.5 rounded-lg bg-slate-950/40 border border-white/5 ${aiStyle.iconColor} shrink-0`}>
                          {aiResult.recommendation?.toLowerCase()?.includes('do not') ? (
                            <ShieldAlert className="w-6 h-6 animate-pulse" />
                          ) : aiResult.recommendation?.toLowerCase()?.includes('caution') ? (
                            <AlertTriangle className="w-6 h-6" />
                          ) : (
                            <ShieldCheck className="w-6 h-6" />
                          )}
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono tracking-wider uppercase opacity-60">RECOMMENDED ACTION VERDICT</span>
                          <h4 className={`text-base font-extrabold tracking-wide ${aiStyle.iconColor}`}>
                            {(aiResult.recommendation || 'NOT AVAILABLE').toUpperCase()}
                          </h4>
                        </div>
                      </div>

                      {/* AI Summary report */}
                      <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-3 relative">
                        <div className="absolute top-4 right-4">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleCopyText(aiResult.summary, setCopiedSummary)}
                            icon={copiedSummary ? Check : Copy}
                            className="px-2.5 py-1 text-[9px] h-auto"
                          >
                            {copiedSummary ? 'Copied' : 'Copy'}
                          </Button>
                        </div>
                        <h4 className="text-xs font-bold font-mono text-accent uppercase tracking-wider flex items-center gap-1.5">
                          <Brain className="w-4 h-4 text-accent animate-pulse" />
                          AI Summary Report
                        </h4>
                        <p className="text-sm font-semibold text-white leading-relaxed pr-12">
                          {aiResult.summary}
                        </p>
                      </div>

                      {/* Details text */}
                      <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-2.5">
                        <h4 className="text-xs font-bold font-mono text-accent uppercase tracking-wider flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-accent" />
                          Risk Assessment Details
                        </h4>
                        <p className="text-xs md:text-sm text-slate-350 leading-relaxed">
                          {aiResult.details}
                        </p>
                      </div>

                      {/* Key Findings Checklist */}
                      {Array.isArray(aiResult.keyFindings) && aiResult.keyFindings.length > 0 && (
                        <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-3">
                          <h4 className="text-xs font-bold font-mono text-accent uppercase tracking-wider">
                            Key Audit Findings
                          </h4>
                          <ul className="space-y-2 text-xs font-mono text-slate-400">
                            {aiResult.keyFindings.map((finding, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                                <span>{finding}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Cybersecurity Pro Tip */}
                      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 flex gap-3 text-xs leading-relaxed text-slate-400">
                        <div className="p-1.5 rounded bg-accent/10 text-accent self-start shrink-0">
                          <Lightbulb className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold text-white block mb-0.5">Cybersecurity Pro Tip</span>
                          {aiResult.educationTip}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="py-12 text-center text-slate-500 text-xs font-mono flex flex-col items-center justify-center gap-2">
                      <HelpCircle className="w-10 h-10 text-slate-700 animate-pulse" />
                      <span>AI report generation failed. Enforcing local fallback logs.</span>
                    </div>
                  )}
                </div>
              ) : (
                /* TECHNICAL DIAGNOSTICS SECTION */
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Engine statuses */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Google Safe Browsing */}
                    <div className="glass-panel border border-slate-800 p-4 rounded-xl">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold block mb-1.5">
                        Google Safe Browsing
                      </span>
                      {analysisResult.googleSafeBrowsing?.status === 'unavailable' ? (
                        <span className="text-xs text-slate-500 font-semibold font-mono">Status: Unavailable</span>
                      ) : analysisResult.googleSafeBrowsing?.isSafe ? (
                        <span className="text-xs text-success font-semibold flex items-center gap-1 font-sans">
                          <ShieldCheck className="w-4 h-4" /> Clean (No Threats)
                        </span>
                      ) : (
                        <div className="space-y-1">
                          <span className="text-xs text-danger font-bold flex items-center gap-1">
                            <ShieldAlert className="w-4 h-4 animate-pulse" /> Unsafe Flagged
                          </span>
                          <p className="text-[10px] text-slate-400 font-mono">Type: {analysisResult.googleSafeBrowsing?.threatType || 'N/A'}</p>
                        </div>
                      )}
                    </div>

                    {/* VirusTotal */}
                    <div className="glass-panel border border-slate-800 p-4 rounded-xl">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold block mb-1.5">
                        VirusTotal Registry
                      </span>
                      {analysisResult.virusTotal?.status === 'unavailable' ? (
                        <span className="text-xs text-slate-500 font-semibold font-mono">Status: Unavailable</span>
                      ) : (
                        <div className="space-y-1 text-xs">
                          <p className="text-slate-300 font-semibold">
                            Detections: <span className={(analysisResult.virusTotal?.maliciousCount || 0) > 0 ? "text-danger font-bold" : "text-success font-semibold"}>
                              {analysisResult.virusTotal?.maliciousCount || 0} / {(analysisResult.virusTotal?.maliciousCount || 0) + (analysisResult.virusTotal?.harmlessCount || 0) + (analysisResult.virusTotal?.undetectedCount || 0)}
                            </span>
                          </p>
                          <p className="text-[10px] text-slate-450 font-mono">Community Score: {analysisResult.virusTotal?.communityReputation || 0}</p>
                        </div>
                      )}
                    </div>

                    {/* Brand Similarity spoof check */}
                    <div className="glass-panel border border-slate-800 p-4 rounded-xl">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold block mb-1.5">
                        Brand Similarity Spoof
                      </span>
                      {analysisResult.brandSimilarity?.similar ? (
                        <div className="space-y-0.5">
                          <span className="text-xs text-danger font-bold flex items-center gap-1 font-sans">
                            <ShieldAlert className="w-4 h-4" /> Spoof Detected
                          </span>
                          <p className="text-[9px] text-slate-450 font-mono">Imitates: "{analysisResult.brandSimilarity?.brand || 'N/A'}"</p>
                        </div>
                      ) : (
                        <span className="text-xs text-success font-semibold flex items-center gap-1 font-sans">
                          <ShieldCheck className="w-4 h-4" /> Valid Domain Match
                        </span>
                      )}
                    </div>

                    {/* Homograph check */}
                    <div className="glass-panel border border-slate-800 p-4 rounded-xl">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold block mb-1.5">
                        Homograph Unicode Check
                      </span>
                      {analysisResult.homograph?.isHomograph ? (
                        <div className="space-y-0.5">
                          <span className="text-xs text-danger font-bold flex items-center gap-1 font-sans">
                            <ShieldAlert className="w-4 h-4" /> Unicode Spoof Alert
                          </span>
                          <p className="text-[9px] text-slate-450 font-mono">Actual: "{analysisResult.homograph?.punycode || 'N/A'}"</p>
                        </div>
                      ) : (
                        <span className="text-xs text-success font-semibold flex items-center gap-1 font-sans">
                          <ShieldCheck className="w-4 h-4" /> Clean (No Spoof Characters)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* SSL Configuration Card */}
                  <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-3">
                    <h4 className="text-xs font-bold font-mono text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-accent" />
                      SSL / TLS Certificate Profile
                    </h4>

                    {analysisResult.ssl?.status === 'unavailable' || !analysisResult.ssl ? (
                      <p className="text-xs text-slate-550 font-mono">SSL audit unavailable.</p>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 font-mono text-[11px] text-slate-400">
                        <div>
                          <span className="text-[9px] text-slate-550 block font-bold uppercase">SSL Connection</span>
                          <span className={analysisResult.ssl.valid ? "text-success font-bold" : "text-danger font-bold"}>
                            {analysisResult.ssl.valid ? "Secure (HTTPS)" : "Insecure (HTTP)"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-550 block font-bold uppercase">Authority Issuer</span>
                          <span className="text-slate-200">{analysisResult.ssl.issuer || "None"}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-550 block font-bold uppercase">Time Remaining</span>
                          <span className="text-slate-200">{analysisResult.ssl.daysRemaining ?? "0"} Days</span>
                        </div>
                        <div className="border-t border-slate-900 pt-2 col-span-2 md:col-span-3">
                          <span className="text-[9px] text-slate-550 block font-bold uppercase">Validity Lifetime</span>
                          <span className="text-slate-350">
                            {analysisResult.ssl.validFrom || "N/A"} to {analysisResult.ssl.validTo || "N/A"}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* WHOIS Domain Registration */}
                  <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-3">
                    <h4 className="text-xs font-bold font-mono text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-accent" />
                      WHOIS Domain Registration Profile
                    </h4>

                    {analysisResult.domainInfo?.status === 'unavailable' || !analysisResult.domainInfo ? (
                      <p className="text-xs text-slate-550 font-mono">WHOIS details unavailable.</p>
                    ) : (
                      <div className="grid grid-cols-2 gap-4 font-mono text-[11px] text-slate-400">
                        <div>
                          <span className="text-[9px] text-slate-550 block font-bold uppercase">Domain Lifetime</span>
                          <span className={(analysisResult.domainInfo.domainAgeDays && analysisResult.domainInfo.domainAgeDays <= 30) ? "text-danger font-bold" : "text-slate-200"}>
                            {analysisResult.domainInfo.domainAgeDays || "0"} Days Old
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-550 block font-bold uppercase">Authorized Registrar</span>
                          <span className="text-slate-200 truncate block">{analysisResult.domainInfo.registrar || "N/A"}</span>
                        </div>
                        <div className="border-t border-slate-900 pt-2">
                          <span className="text-[9px] text-slate-550 block font-bold uppercase">Created On</span>
                          <span className="text-slate-300">{analysisResult.domainInfo.registrationDate || "N/A"}</span>
                        </div>
                        <div className="border-t border-slate-900 pt-2">
                          <span className="text-[9px] text-slate-550 block font-bold uppercase">Assigned Name Servers</span>
                          <span className="text-slate-300 block truncate">
                            {Array.isArray(analysisResult.domainInfo.nameServers) 
                              ? analysisResult.domainInfo.nameServers.slice(0, 2).join(', ') 
                              : "N/A"}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Triggered Risk Indicators */}
                  {analysisResult.reasons && analysisResult.reasons.length > 0 && (
                    <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-2">
                      <h4 className="text-xs font-bold font-mono text-danger uppercase tracking-wider flex items-center gap-1.5">
                        <Terminal className="w-4 h-4 text-danger" />
                        Triggered Risk Indicators
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-350 font-mono">
                        {analysisResult.reasons.map((r, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="text-danger shrink-0">•</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                </div>
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default LinkAnalyzer;
