import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { 
  ShieldCheck, 
  Sparkles, 
  AlertTriangle, 
  Copy, 
  Check, 
  RefreshCw, 
  X,
  FileText,
  ShieldAlert,
  Lock,
  Calendar,
  Layers,
  Activity,
  Award,
  Terminal,
  Brain,
  Lightbulb,
  CheckCircle2,
  HelpCircle,
  FileDown,
  Upload,
  Eye,
  SlidersHorizontal,
  Flame,
  Info,
  CreditCard,
  Wifi,
  Mail,
  MessageSquare,
  Phone,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

import PageHeader from '../../components/PageHeader';
import Button from '../../components/Button';
import ScannerCamera from '../../components/ScannerCamera';
import ScannerControls from '../../components/ScannerControls';
import ScannerStatus from '../../components/ScannerStatus';
import URLPreviewCard from '../../components/URLPreviewCard';
import PermissionCard from '../../components/PermissionCard';
import ErrorCard from '../../components/ErrorCard';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';

// Heuristic & Custom Visual Components (Phase 6)
import RiskGauge from '../../components/RiskGauge';
import SecurityTimeline from '../../components/SecurityTimeline';
import { exportPdfReport } from '../../utils/pdfGenerator';

// QR Parser Helpers & Datasets (Phase 7-8 Connection)
import { 
  determineQrType, 
  parseUpiQr, 
  parseWiFiQr, 
  parseEmailQr, 
  parseSmsQr 
} from '../../utils/qrParser';
import demoDataset from '../../utils/demoDataset.json';

// API & Global Context Imports
import { scanUrlEndpoint } from '../../services/api';
import { useSecurity } from '../../context/SecurityContext';

const Scanner = () => {
  const { addScan, demoMode, setDemoMode } = useSecurity();

  const [isScanning, setIsScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('Stopped'); // 'Stopped' | 'Camera Ready' | 'Scanning...' | 'QR Detected' | 'Paused' | 'Error'
  const [error, setError] = useState(null);
  const [permissionState, setPermissionState] = useState('prompt'); // 'prompt' | 'granted' | 'denied' | 'notfound' | 'busy'
  
  // Camera devices trackers
  const [devices, setDevices] = useState([]);
  const [currentDeviceIndex, setCurrentDeviceIndex] = useState(0);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  // Decoded QR Trackers
  const [decodedText, setDecodedText] = useState('');
  const [qrType, setQrType] = useState('Text'); // 'Website URL' | 'UPI Payment' | 'WiFi' | 'Email' | 'SMS' | 'Phone Number' | 'Text'
  const [copiedText, setCopiedText] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [wifiPasswordVisible, setWifiPasswordVisible] = useState(false);

  // Unified Real-Time Threat Analysis States (Phases 4-8 Connection)
  const [analysisResult, setAnalysisResult] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('Checking Security...');
  const [modalTab, setModalTab] = useState('ai');
  const [showOverrideConfirm, setShowOverrideConfirm] = useState(false);
  const [understandRiskChecked, setUnderstandRiskChecked] = useState(false);

  // Dynamic Timeline steps tracker
  const [timelineSteps, setTimelineSteps] = useState({
    qrScan: 'pending',
    urlExtract: 'pending',
    urlParse: 'pending',
    localAnalysis: 'pending',
    safeBrowsing: 'pending',
    virusTotal: 'pending',
    sslCheck: 'pending',
    domainInfo: 'pending',
    aiExplanation: 'pending'
  });

  const html5QrCodeRef = useRef(null);
  const elementId = 'qr-scanner-viewport';

  // Release camera on component unmount
  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current) {
        if (html5QrCodeRef.current.isScanning) {
          html5QrCodeRef.current.stop()
            .then(() => {
              console.log('[Scanner] Camera released cleanly on navigation');
            })
            .catch((err) => {
              console.error('[Scanner] Failed to release camera on navigation', err);
            });
        }
      }
    };
  }, []);

  const handleStartScan = async () => {
    setLoading(true);
    setError(null);
    setDecodedText('');
    setQrType('Text');
    setStatus('Scanning...');
    resetTimeline();

    // 1. Secure context and browser capabilities validation
    if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      setPermissionState('denied');
      setStatus('Error');
      setError('Secure Context Required: Modern mobile browsers block camera access in non-HTTPS (insecure) connections. Access this site via HTTPS or localhost.');
      setLoading(false);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setPermissionState('notfound');
      setStatus('Error');
      setError('Browser Unsupported: Your browser or web container does not support camera capture APIs.');
      setLoading(false);
      return;
    }

    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(elementId);
      }

      // If we don't have camera list populated yet, try starting directly with facingMode: "environment"
      // to trigger permission request without enumerateDevices block.
      let cameraConfig;
      if (devices.length > 0) {
        cameraConfig = devices[currentDeviceIndex].id;
      } else {
        cameraConfig = { facingMode: "environment" };
      }

      try {
        await html5QrCodeRef.current.start(
          cameraConfig,
          {
            fps: 15,
            qrbox: (width, height) => {
              const size = Math.min(width, height) * 0.7;
              return { width: size, height: size };
            }
          },
          (text) => {
            handleQrDetected(text);
          },
          (err) => {
            // Standard noise ignored
          }
        );
      } catch (startErr) {
        // Graceful fallback if environment/back camera is not available on this hardware
        if (devices.length === 0) {
          console.warn('[Scanner] environment camera start failed, attempting user-facing camera fallback...', startErr);
          try {
            await html5QrCodeRef.current.start(
              { facingMode: "user" },
              {
                fps: 15,
                qrbox: (width, height) => {
                  const size = Math.min(width, height) * 0.7;
                  return { width: size, height: size };
                }
              },
              (text) => handleQrDetected(text),
              (err) => {}
            );
          } catch (userErr) {
            console.warn('[Scanner] user-facing camera start failed, falling back to camera list enumeration...', userErr);
            // Finally, fall back to enumerating cameras
            const cameraList = await Html5Qrcode.getCameras();
            setDevices(cameraList);
            if (cameraList && cameraList.length > 0) {
              await html5QrCodeRef.current.start(
                cameraList[0].id,
                {
                  fps: 15,
                  qrbox: (width, height) => {
                    const size = Math.min(width, height) * 0.7;
                    return { width: size, height: size };
                  }
                },
                (text) => handleQrDetected(text),
                (err) => {}
              );
            } else {
              throw new Error('No active camera hardware found or permission denied.');
            }
          }
        } else {
          throw startErr;
        }
      }

      setIsScanning(true);
      setPermissionState('granted');
      setStatus('Scanning...');

      // Populate device list dynamically after successful permission grant & stream start
      if (devices.length === 0) {
        try {
          const cameraList = await Html5Qrcode.getCameras();
          setDevices(cameraList);
          
          // Match running track settings to select current device index
          try {
            const activeSettings = html5QrCodeRef.current.getRunningTrackSettings();
            const activeDeviceId = activeSettings.deviceId;
            
            if (activeDeviceId && cameraList.length > 0) {
              const index = cameraList.findIndex(cam => cam.id === activeDeviceId);
              if (index !== -1) {
                setCurrentDeviceIndex(index);
              }
            }
          } catch (e) {
            console.warn('[Scanner] Failed to match running camera settings:', e);
          }
        } catch (e) {
          console.warn('[Scanner] Failed to fetch device list after starting:', e);
        }
      }

      try {
        const capabilities = html5QrCodeRef.current.getRunningTrackCapabilities();
        setTorchSupported(!!capabilities.torch);
        setTorchOn(false);
      } catch (e) {
        console.warn('[Scanner] Failed to get running track capabilities:', e);
        setTorchSupported(false);
      }

    } catch (err) {
      console.error('[Scanner] Startup failure:', err);
      const errMsg = err.toString().toLowerCase();
      
      // Clean up the html5-qrcode instance on failure to prevent transition locks
      if (html5QrCodeRef.current) {
        try {
          html5QrCodeRef.current.clear();
        } catch (clearErr) {
          console.warn('[Scanner] Failed to clear scanner instance on startup error:', clearErr);
        }
        html5QrCodeRef.current = null;
      }

      if (errMsg.includes('permission') || errMsg.includes('notallowed') || errMsg.includes('permission denied')) {
        setPermissionState('denied');
        setError('Camera permission denied: Please grant camera access in browser privacy controls.');
      } else if (errMsg.includes('busy') || errMsg.includes('readable') || errMsg.includes('in use') || errMsg.includes('could not start video source')) {
        setPermissionState('busy');
        setError('Camera already in use: The hardware stream is locked by another app or tab.');
      } else if (errMsg.includes('not found') || errMsg.includes('no device') || errMsg.includes('devicesnotfound')) {
        setPermissionState('notfound');
        setError('No camera found: We could not detect any optical capture hardware on this device.');
      } else {
        setError(err.message || 'Camera initialization failed: The browser failed to access the optical device.');
      }
      
      setStatus('Error');
      setIsScanning(false);
    } finally {
      setLoading(false);
    }
  };

  const handleStopScan = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      setLoading(true);
      try {
        await html5QrCodeRef.current.stop();
        setIsScanning(false);
        setTorchSupported(false);
        setTorchOn(false);
        setStatus('Stopped');
      } catch (err) {
        console.error('[Scanner] Stop error:', err);
        setError('Scanner failed to stop video stream.');
        setStatus('Error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSwitchCamera = async () => {
    if (devices.length > 1) {
      const nextIndex = (currentDeviceIndex + 1) % devices.length;
      setCurrentDeviceIndex(nextIndex);

      setLoading(true);
      try {
        if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }

        const selectedCam = devices[nextIndex];
        await html5QrCodeRef.current.start(
          selectedCam.id,
          {
            fps: 15,
            qrbox: (width, height) => {
              const size = Math.min(width, height) * 0.7;
              return { width: size, height: size };
            }
          },
          (text) => handleQrDetected(text),
          () => {}
        );

        setIsScanning(true);
        setStatus('Scanning...');

        try {
          const capabilities = html5QrCodeRef.current.getRunningTrackCapabilities();
          setTorchSupported(!!capabilities.torch);
          setTorchOn(false);
        } catch (e) {
          console.warn('[Scanner] Failed to get running track capabilities:', e);
          setTorchSupported(false);
        }
      } catch (err) {
        console.error('[Scanner] Switch device error:', err);
        setError('Failed to toggle active camera hardware.');
        setStatus('Error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleToggleTorch = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning && torchSupported) {
      try {
        const nextTorch = !torchOn;
        await html5QrCodeRef.current.applyVideoConstraints({
          advanced: [{ torch: nextTorch }]
        });
        setTorchOn(nextTorch);
      } catch (err) {
        console.error('[Scanner] Torch control error:', err);
      }
    }
  };

  // Decode QR codes from uploaded files
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setDecodedText('');
    setQrType('Text');
    setStatus('Scanning...');
    resetTimeline();

    await handleStopScan();

    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(elementId);
      }
      const text = await html5QrCodeRef.current.scanFile(file, false);
      handleQrDetected(text);
    } catch (err) {
      console.error('[Scanner] File upload QR scan error:', err);
      setError('No valid QR code barcode detected in the uploaded image. Ensure the image is clear.');
      setStatus('Error');
    } finally {
      setLoading(false);
    }
  };

  const handleQrDetected = async (text) => {
    if (!text || text.trim() === '') return;

    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
        setIsScanning(false);
        setTorchSupported(false);
        setTorchOn(false);
      } catch (err) {
        console.error('[Scanner] Failed to stop stream on QR detection:', err);
      }
    }

    const parsedText = text.trim();
    setDecodedText(parsedText);
    setStatus('QR Detected');

    // 1. Identify QR content category (Task requirement)
    const type = determineQrType(parsedText);
    setQrType(type);

    setTimelineSteps(prev => ({
      ...prev,
      qrScan: 'completed',
      urlExtract: 'completed'
    }));

    // 2. Automate analysis if QR is a website link (No direct opening)
    if (type === 'Website URL') {
      let normalizedUrl = parsedText;
      if (!normalizedUrl.toLowerCase().startsWith('http://') && !normalizedUrl.toLowerCase().startsWith('https://')) {
        normalizedUrl = 'https://' + normalizedUrl;
      }
      handleAnalyzeUrl(normalizedUrl);
    }
  };

  const resetTimeline = () => {
    setTimelineSteps({
      qrScan: 'pending',
      urlExtract: 'pending',
      urlParse: 'pending',
      localAnalysis: 'pending',
      safeBrowsing: 'pending',
      virusTotal: 'pending',
      sslCheck: 'pending',
      domainInfo: 'pending',
      aiExplanation: 'pending'
    });
  };

  // Threat verification sequence
  const handleAnalyzeUrl = async (urlToAnalyze) => {
    setAnalysisLoading(true);
    setIsAnalysisModalOpen(true);
    setModalTab('ai');
    setError(null);
    setAnalysisResult(null);
    setAiResult(null);
    setShowOverrideConfirm(false);
    setUnderstandRiskChecked(false);

    setTimelineSteps(prev => ({
      ...prev,
      urlParse: 'loading',
      localAnalysis: 'pending'
    }));

    const steps = [
      'Checking Security...',
      'Generating AI Explanation...',
      'Preparing Final Report...'
    ];

    let stepIdx = 0;
    setLoadingStep(steps[0]);
    
    const progressTimer = setInterval(() => {
      if (stepIdx < steps.length - 1) {
        stepIdx++;
        setLoadingStep(steps[stepIdx]);
      }
    }, 900);

    // CASE 1: OFFLINE DEMO SIMULATION
    if (demoMode) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      clearInterval(progressTimer);
      
      const lowercaseUrl = urlToAnalyze.toLowerCase();
      let matchedCase = demoDataset.find(item => lowercaseUrl.includes(item.trigger));

      if (!matchedCase) {
        matchedCase = demoDataset.find(item => item.trigger === 'paypal') || demoDataset[3];
      }

      let cleanHostname = 'unknown-host';
      try {
        cleanHostname = new URL(urlToAnalyze).hostname;
      } catch (_) {
        cleanHostname = urlToAnalyze;
      }

      const mockAnalysis = {
        ...matchedCase.analysis,
        url: urlToAnalyze,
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
      setTimelineSteps(prev => ({ ...prev, urlParse: 'completed', localAnalysis: 'loading' }));
      
      const response = await scanUrlEndpoint(urlToAnalyze);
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
      console.error('[Scanner] Live Scan error:', err);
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
      setIsAnalysisModalOpen(false); 
      setStatus('Error');
    } finally {
      setAnalysisLoading(false);
    }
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

  const handleScanAgain = () => {
    setDecodedText('');
    setQrType('Text');
    handleStartScan();
  };

  const handleCancelPreview = () => {
    setDecodedText('');
    setQrType('Text');
    handleStopScan();
  };

  const handleDownloadPdf = () => {
    if (analysisResult) {
      exportPdfReport(analysisResult, aiResult);
    }
  };

  const handleCloseNonUrl = () => {
    setDecodedText('');
    setQrType('Text');
    handleStopScan();
  };

  const getConfidenceColor = (score) => {
    if (score < 50) return 'bg-danger';
    if (score < 80) return 'bg-warning';
    return 'bg-success';
  };

  // Helper Badge Renderers
  const getStatusBadge = (riskLevel) => {
    const uppercaseLevel = riskLevel ? riskLevel.toUpperCase() : 'UNKNOWN';
    if (uppercaseLevel === 'SAFE') {
      return <span className="px-3 py-1.5 text-xs font-bold rounded-full bg-success/15 text-success border border-success/30 uppercase tracking-wider font-mono">Safe</span>;
    }
    if (uppercaseLevel === 'SUSPICIOUS') {
      return <span className="px-3 py-1.5 text-xs font-bold rounded-full bg-warning/15 text-warning border border-warning/30 uppercase tracking-wider font-mono">Suspicious</span>;
    }
    return <span className="px-3 py-1.5 text-xs font-bold rounded-full bg-danger/15 text-danger border border-danger/30 animate-pulse uppercase tracking-wider font-bold font-mono">Malicious</span>;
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

  // Decoded UPI fields
  const upiData = qrType === 'UPI Payment' ? parseUpiQr(decodedText) : null;
  // Decoded WiFi parameters
  const wifiData = qrType === 'WiFi' ? parseWiFiQr(decodedText) : null;
  // Decoded Emails
  const emailData = qrType === 'Email' ? parseEmailQr(decodedText) : null;
  // Decoded SMS
  const smsData = qrType === 'SMS' ? parseSmsQr(decodedText) : null;

  return (
    <div>
      <PageHeader 
        title="Secure QR Scanner" 
        subtitle="Point your camera at a QR code to decode, parse, and verify URL endpoints securely."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Scanner Viewport / Results Card (Col 7) */}
        <div className="lg:col-span-7 flex flex-col items-center gap-6">
          
          {/* Always mount the scanner viewport container in the DOM to prevent html5-qrcode startup errors,
              but hide it visually if permissions are blocked, an error has occurred, or a QR code is active. */}
          <div className={decodedText !== '' || permissionState === 'denied' || permissionState === 'notfound' || permissionState === 'busy' || status === 'Error' ? "hidden" : "w-full flex justify-center"}>
            <ScannerCamera 
              elementId={elementId}
              isScanning={isScanning}
              loading={loading}
              status={status}
              onFileUpload={handleFileUpload}
            />
          </div>

          {decodedText === '' ? (
            /* ACTIVE SCANNER VIEW CARDS & CONTROLS */
            <>
              {permissionState === 'denied' || permissionState === 'notfound' || permissionState === 'busy' ? (
                <PermissionCard 
                  permissionState={permissionState}
                  onRequestPermission={handleStartScan}
                />
              ) : status === 'Error' ? (
                <ErrorCard 
                  message={error} 
                  onRetry={handleStartScan}
                  onReset={handleStopScan}
                />
              ) : null}

              {permissionState !== 'denied' && permissionState !== 'notfound' && permissionState !== 'busy' && status !== 'Error' && (
                <ScannerControls 
                  isScanning={isScanning}
                  hasMultipleCameras={devices.length > 1}
                  torchSupported={torchSupported}
                  torchOn={torchOn}
                  onStart={handleStartScan}
                  onStop={handleStopScan}
                  onSwitch={handleSwitchCamera}
                  onToggleTorch={handleToggleTorch}
                  disabled={loading}
                />
              )}
            </>
          ) : qrType === 'Website URL' ? (
            /* PREVIEW CARD FOR VALID URL */
            <URLPreviewCard 
              url={decodedText}
              onScanAgain={handleScanAgain}
              onCancel={handleCancelPreview}
              onAnalyze={handleAnalyzeUrl}
            />
          ) : qrType === 'UPI Payment' ? (
            /* RENDER UPI PAYMENT PREVIEW CARD (TASK UPI QR FLOW) */
            <div className="glass-panel border border-slate-800 rounded-2xl p-6 w-full max-w-md mx-auto space-y-5 animate-fade-in shadow-2xl">
              <div className="flex justify-center">
                <div className="p-3.5 rounded-xl bg-warning/15 border border-warning/30 text-warning">
                  <CreditCard className="w-8 h-8" />
                </div>
              </div>

              <div className="text-center">
                <span className="text-[10px] font-bold font-mono text-warning uppercase tracking-widest bg-warning/15 px-2.5 py-0.5 rounded">
                  UPI PAYMENT QR DETECTED
                </span>
                <h3 className="text-lg font-bold text-white mt-3">Payment Recipient Info</h3>
              </div>

              {/* Warning box */}
              <div className="p-3.5 rounded-xl bg-danger/10 border border-danger/20 flex gap-2 text-xs text-slate-300 leading-relaxed">
                <ShieldAlert className="w-5 h-5 text-danger shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Security Pre-Audit Alert</span>
                  Verify the recipient and payment UPI ID details carefully before proceeding. Fraud stickers can be pasted over standard storefront codes to hijack transfers.
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-4 text-left space-y-3 font-mono text-xs">
                <div>
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">Payee Recipient</span>
                  <span className="text-slate-200 font-bold">{upiData.payeeName}</span>
                </div>
                <div className="border-t border-slate-850 pt-2">
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">UPI ID Address</span>
                  <span className="text-slate-350">{upiData.upiId}</span>
                </div>
                <div className="border-t border-slate-850 pt-2 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase font-bold block">Requested Amount</span>
                    <span className="text-white font-bold">{upiData.amount !== 'N/A' ? `INR ${upiData.amount}` : 'Open Amount (Any)'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase font-bold block">Transaction Note</span>
                    <span className="text-slate-300 truncate block">{upiData.note}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={handleCancelPreview}>
                  Cancel
                </Button>
                <a href={decodedText} className="flex-1" target="_blank" rel="noopener noreferrer">
                  <Button variant="primary" className="w-full" icon={ExternalLink}>
                    Open UPI App
                  </Button>
                </a>
              </div>
            </div>
          ) : qrType === 'WiFi' ? (
            /* RENDER WIFI ACCESS CARD */
            <div className="glass-panel border border-slate-800 rounded-2xl p-6 w-full max-w-md mx-auto space-y-5 animate-fade-in shadow-2xl">
              <div className="flex justify-center">
                <div className="p-3.5 rounded-xl bg-accent/15 border border-accent/30 text-accent">
                  <Wifi className="w-8 h-8" />
                </div>
              </div>

              <div className="text-center">
                <span className="text-[10px] font-bold font-mono text-accent uppercase tracking-widest bg-accent/15 px-2.5 py-0.5 rounded">
                  WIFI CREDENTIALS DETECTED
                </span>
                <h3 className="text-lg font-bold text-white mt-3">Wireless Network Info</h3>
              </div>

              {/* Wi-Fi Details */}
              <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-4 text-left space-y-3 font-mono text-xs">
                <div>
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">Network SSID</span>
                  <span className="text-slate-200 font-bold text-sm">{wifiData.ssid}</span>
                </div>
                <div className="border-t border-slate-850 pt-2 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase font-bold block">Authentication Type</span>
                    <span className="text-slate-300">{wifiData.type}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase font-bold block">Network Password</span>
                    <span className="text-slate-300">
                      {wifiPasswordVisible ? wifiData.password : '••••••••'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setWifiPasswordVisible(!wifiPasswordVisible)}
                  className="flex-1 text-[11px]"
                >
                  {wifiPasswordVisible ? 'Hide Password' : 'Show Password'}
                </Button>
                <Button 
                  variant="secondary" 
                  size="sm"
                  onClick={() => handleCopyText(wifiData.password, setCopiedText)}
                  icon={copiedText ? Check : Copy}
                  className="flex-1 text-[11px]"
                >
                  {copiedText ? 'Copied' : 'Copy Pass'}
                </Button>
                <Button variant="primary" size="sm" onClick={handleScanAgain} className="flex-1 text-[11px]">
                  Scan Again
                </Button>
              </div>
            </div>
          ) : qrType === 'Email' ? (
            /* EMAIL CREDENTIALS CARD */
            <div className="glass-panel border border-slate-800 rounded-2xl p-6 w-full max-w-md mx-auto space-y-5 animate-fade-in shadow-2xl">
              <div className="flex justify-center">
                <div className="p-3.5 rounded-xl bg-accent/15 border border-accent/30 text-accent">
                  <Mail className="w-8 h-8" />
                </div>
              </div>

              <div className="text-center">
                <span className="text-[10px] font-bold font-mono text-accent uppercase tracking-widest bg-accent/15 px-2.5 py-0.5 rounded">
                  EMAIL DRAFT DETECTED
                </span>
                <h3 className="text-lg font-bold text-white mt-3">Mail Message Details</h3>
              </div>

              <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-4 text-left space-y-3 font-mono text-xs">
                <div>
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">To Recipient</span>
                  <span className="text-slate-200 select-all font-bold">{emailData.recipient}</span>
                </div>
                <div className="border-t border-slate-850 pt-2">
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">Subject Header</span>
                  <span className="text-slate-300">{emailData.subject}</span>
                </div>
                <div className="border-t border-slate-850 pt-2">
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">Message Body</span>
                  <p className="text-slate-400 mt-1 max-h-24 overflow-y-auto text-left leading-relaxed">
                    {emailData.body}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={handleCancelPreview}>
                  Cancel
                </Button>
                <a href={decodedText} className="flex-1" target="_blank" rel="noopener noreferrer">
                  <Button variant="primary" className="w-full" icon={ExternalLink}>
                    Send Email
                  </Button>
                </a>
              </div>
            </div>
          ) : qrType === 'SMS' ? (
            /* SMS DISPATCHER CARD */
            <div className="glass-panel border border-slate-800 rounded-2xl p-6 w-full max-w-md mx-auto space-y-5 animate-fade-in shadow-2xl">
              <div className="flex justify-center">
                <div className="p-3.5 rounded-xl bg-accent/15 border border-accent/30 text-accent">
                  <MessageSquare className="w-8 h-8" />
                </div>
              </div>

              <div className="text-center">
                <span className="text-[10px] font-bold font-mono text-accent uppercase tracking-widest bg-accent/15 px-2.5 py-0.5 rounded">
                  SMS DISPATCH DETECTED
                </span>
                <h3 className="text-lg font-bold text-white mt-3">Text Message Template</h3>
              </div>

              <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-4 text-left space-y-3 font-mono text-xs">
                <div>
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">Phone Number</span>
                  <span className="text-slate-200 select-all font-bold">{smsData.phone}</span>
                </div>
                <div className="border-t border-slate-850 pt-2">
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">Message Body</span>
                  <p className="text-slate-350 mt-1">{smsData.body}</p>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={handleCancelPreview}>
                  Cancel
                </Button>
                <a href={decodedText} className="flex-1" target="_blank" rel="noopener noreferrer">
                  <Button variant="primary" className="w-full" icon={ExternalLink}>
                    Open SMS App
                  </Button>
                </a>
              </div>
            </div>
          ) : qrType === 'Phone Number' ? (
            /* PHONE CALL CARD */
            <div className="glass-panel border border-slate-800 rounded-2xl p-6 w-full max-w-md mx-auto space-y-5 animate-fade-in shadow-2xl">
              <div className="flex justify-center">
                <div className="p-3.5 rounded-xl bg-accent/15 border border-accent/30 text-accent">
                  <Phone className="w-8 h-8" />
                </div>
              </div>

              <div className="text-center">
                <span className="text-[10px] font-bold font-mono text-accent uppercase tracking-widest bg-accent/15 px-2.5 py-0.5 rounded">
                  PHONE CONTACT DETECTED
                </span>
                <h3 className="text-lg font-bold text-white mt-3">Phone Line Contacts</h3>
              </div>

              <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-4 text-center font-mono text-lg font-bold text-white select-all">
                {decodedText.replace(/^tel:/i, '')}
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={handleCancelPreview}>
                  Cancel
                </Button>
                <a href={decodedText} className="flex-1" target="_blank" rel="noopener noreferrer">
                  <Button variant="primary" className="w-full" icon={Phone}>
                    Dial Number
                  </Button>
                </a>
              </div>
            </div>
          ) : (
            /* DECODED PLAIN TEXT / DEFAULT DISPLAY */
            <div className="glass-panel border border-slate-800 rounded-2xl p-6 w-full max-w-md mx-auto space-y-5 animate-fade-in shadow-2xl">
              <div className="flex justify-center">
                <div className="p-3.5 rounded-full bg-success/10 border border-success/30 text-success">
                  <ShieldCheck className="w-8 h-8" />
                </div>
              </div>

              <div className="text-center">
                <span className="text-[10px] font-bold font-mono text-success uppercase tracking-widest bg-success/15 px-2.5 py-0.5 rounded">
                  QR DATA EXTRACTED
                </span>
                <h3 className="text-lg font-bold text-white mt-3">QR Code Detected Successfully</h3>
                <p className="text-slate-400 text-xs mt-1">
                  Decoded content is text metadata and does not contain valid URL redirection headers.
                </p>
              </div>

              {/* Text Container */}
              <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-4 text-left">
                <span className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-widest block mb-1">
                  Decoded Content
                </span>
                <pre className="text-slate-200 text-xs font-mono break-all whitespace-pre-wrap select-all font-semibold max-h-48 overflow-y-auto">
                  {decodedText}
                </pre>
              </div>

              {/* Action items */}
              <div className="flex gap-3 pt-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={handleCloseNonUrl}
                  icon={X}
                >
                  Close
                </Button>
                <Button 
                  variant="secondary" 
                  className="flex-1"
                  onClick={() => handleCopyText(decodedText, setCopiedUrl)}
                  icon={copiedUrl ? Check : Copy}
                >
                  {copiedUrl ? 'Copied' : 'Copy Text'}
                </Button>
                <Button 
                  variant="primary" 
                  className="flex-1"
                  onClick={handleScanAgain}
                  icon={RefreshCw}
                >
                  Scan Again
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Informative Side Panel (Col 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Dashboard Demo Mode Switch */}
          <div className="glass-panel border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-bold text-white mb-3 tracking-wider uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-2">
              <Flame className="w-4 h-4 text-warning" />
              Demo Settings
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
              Internet connections can be unstable during live hackathon reviews. Toggle **Demo Mode** to bypass active server pings and simulate scans.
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
                * ACTIVE SIMULATIONS: Any URL containing 'safe' is evaluated as Safe, 'suspicious' as Warning, and brand typos as Phishing blocks.
              </div>
            )}
            {demoMode && (
              <div className="mt-4 pt-3 border-t border-slate-800 space-y-2">
                <span className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-widest block">
                  Simulate QR Detections
                </span>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <button 
                    onClick={() => handleQrDetected("https://safe-url-example.com")}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded text-success font-mono font-bold"
                  >
                    Scan Safe URL
                  </button>
                  <button 
                    onClick={() => handleQrDetected("https://paypal-security-update.com/login")}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded text-danger font-mono font-bold"
                  >
                    Scan Phishing URL
                  </button>
                  <button 
                    onClick={() => handleQrDetected("http://malicious-zip-download-server.net/updater.exe")}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded text-danger font-mono font-bold"
                  >
                    Scan Malware URL
                  </button>
                  <button 
                    onClick={() => handleQrDetected("https://bit.ly/secure-redirect-mvp")}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded text-warning font-mono font-bold"
                  >
                    Scan Short URL
                  </button>
                  <button 
                    onClick={() => handleQrDetected("upi://pay?pa=merchant@bank&pn=Storefront%20Retail&am=250.00&tn=Purchase")}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded text-accent font-mono font-bold"
                  >
                    Scan UPI QR
                  </button>
                  <button 
                    onClick={() => handleQrDetected("WIFI:S:SecureNet;T:WPA;P:SuperSecret123;;")}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded text-accent font-mono font-bold"
                  >
                    Scan WiFi QR
                  </button>
                  <button 
                    onClick={() => handleQrDetected("mailto:support@safeqr.org?subject=SecurityAlert&body=SystemAudited")}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded text-slate-300 font-mono font-bold col-span-2"
                  >
                    Scan Email/SMS/Text
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Status Display Card */}
          <div className="glass-panel border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 tracking-wider uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              Scanner Telemetry
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">Scanner Status:</span>
                <ScannerStatus status={status} />
              </div>

              <div className="flex items-center justify-between border-t border-slate-900 pt-3">
                <span className="text-xs text-slate-400 font-mono">QR Classification:</span>
                <span className="text-xs text-accent font-semibold font-mono uppercase tracking-wider">
                  {decodedText !== '' ? qrType : 'None Scanned'}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-slate-900 pt-3">
                <span className="text-xs text-slate-400 font-mono">Sensors Found:</span>
                <span className="text-xs text-slate-300 font-semibold font-mono">
                  {devices.length > 0 ? `${devices.length} Camera(s) cached` : 'Scanning Hardware...'}
                </span>
              </div>
            </div>
          </div>

          {/* Guide Card */}
          <div className="glass-panel border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 tracking-wider uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-accent" />
              Operational Parameters
            </h3>
            
            <div className="space-y-4 text-xs leading-relaxed text-slate-400">
              <div className="flex items-start gap-2">
                <span className="text-accent font-bold font-mono mt-0.5">•</span>
                <p>
                  <strong>Automatic Containment:</strong> The scanner automatically suspends camera capture intervals once barcode data registers, isolating you from immediate browser navigation attempts.
                </p>
              </div>

              <div className="flex items-start gap-2 border-t border-slate-900/60 pt-3">
                <span className="text-accent font-bold font-mono mt-0.5">•</span>
                <p>
                  <strong>Redirect Isolation:</strong> URL pre-verification card resolves domain naming schemes, HTTP parameters, and protocol safety metrics inside isolated layouts before you decide to explore.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Analysis Telemetry Result Modal */}
      <Modal
        isOpen={isAnalysisModalOpen}
        onClose={() => setIsAnalysisModalOpen(false)}
        title="Unified Security Scan Threat Report"
        size="lg"
        footer={
          <div className="flex flex-col sm:flex-row justify-between items-center w-full gap-4">
            {/* Left side actions (Download PDF & Copy Text) */}
            {analysisResult && !analysisLoading && (
              <div className="flex gap-2 w-full sm:w-auto">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleDownloadPdf} 
                  icon={FileDown}
                  className="flex-1 sm:flex-none text-xs"
                >
                  Download PDF
                </Button>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => handleCopyText(getFormattedThreatReportText(), setCopiedReport)} 
                  icon={copiedReport ? Check : Copy}
                  className="flex-1 sm:flex-none text-xs"
                >
                  {copiedReport ? 'Copied' : 'Copy'}
                </Button>
              </div>
            )}
            
            {/* Right side actions */}
            <div className="flex gap-2 w-full sm:w-auto justify-end">
              <Button variant="outline" size="sm" onClick={() => setIsAnalysisModalOpen(false)}>
                Close
              </Button>
              
              {/* GUARDED OPEN WEBSITE BUTTON (TASK BLOCK LINK OPENING) */}
              {analysisResult && !analysisLoading && (
                <Button 
                  variant={(analysisResult.riskLevel?.toUpperCase() === 'MALICIOUS' || analysisResult.riskLevel?.toUpperCase() === 'HIGH RISK') ? 'danger' : 'primary'} 
                  size="sm" 
                  onClick={handleOpenWebsite}
                  icon={ExternalLink}
                >
                  Open Website
                </Button>
              )}
            </div>
          </div>
        }
      >
        {analysisLoading ? (
          <div className="py-8 space-y-4">
            <Loader text={loadingStep} />
            <div className="max-w-md mx-auto">
              <SecurityTimeline steps={timelineSteps} />
            </div>
          </div>
        ) : analysisResult ? (
          <div className="space-y-6">
            
            {/* Display "This website appears unsafe" WARNING banner for MALICIOUS risk levels (Task requirement) */}
            {(analysisResult.riskLevel?.toUpperCase() === 'MALICIOUS' || analysisResult.riskLevel?.toUpperCase() === 'HIGH RISK') && (
              <div className="p-4 rounded-xl bg-danger/15 border border-danger/45 flex gap-3 text-sm text-danger animate-fade-in">
                <ShieldAlert className="w-5 h-5 text-danger shrink-0 mt-0.5 animate-pulse" />
                <div className="space-y-1">
                  <span className="font-extrabold block uppercase tracking-wider font-mono">This website appears unsafe.</span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    SafeQR threat engines identified critical risk indicators. Direct access is blocked by default. You must acknowledge the risks before continuing.
                  </p>
                </div>
              </div>
            )}

            {/* Header URL block */}
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono">
              <div className="space-y-1 truncate">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Scanned Target</span>
                <p className="text-xs text-white truncate select-all">{analysisResult.url}</p>
              </div>
              <div className="shrink-0 flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleCopyText(analysisResult.url, setCopiedUrl)}
                  icon={copiedUrl ? Check : Copy}
                  className="px-2.5 py-1 text-[10px] h-auto"
                >
                  {copiedUrl ? 'Copied' : 'Copy URL'}
                </Button>
                {getStatusBadge(analysisResult.riskLevel)}
              </div>
            </div>

            {/* Visual Tabs: AI Summary vs Technical Logs */}
            <div className="flex border-b border-slate-850 gap-1.5 p-1 bg-slate-950/30 rounded-xl">
              <button
                onClick={() => setModalTab('ai')}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold font-mono tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                  modalTab === 'ai'
                    ? 'bg-primary text-white shadow-glow'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Brain className="w-3.5 h-3.5" />
                AI SAFETY ANALYST
              </button>
              <button
                onClick={() => setModalTab('technical')}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold font-mono tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                  modalTab === 'technical'
                    ? 'bg-primary text-white shadow-glow'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                TECHNICAL TELEMETRY
              </button>
            </div>

            {/* TAB VIEWPORTS */}
            {modalTab === 'ai' ? (
              /* AI VIEWPORT */
              <div className="space-y-5 animate-fade-in">
                {aiResult ? (
                  <>
                    {/* Recommendation Card */}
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
                        <span className="text-[10px] font-mono tracking-wider uppercase opacity-60">RECOMMENDED ACTION</span>
                        <h4 className={`text-base font-extrabold tracking-wide ${aiStyle.iconColor}`}>
                          {(aiResult.recommendation || 'NOT AVAILABLE').toUpperCase()}
                        </h4>
                      </div>
                    </div>

                    {/* AI Security Summary Card */}
                    <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-2 relative">
                      <div className="absolute top-4 right-4">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleCopyText(aiResult.summary, setCopiedSummary)}
                          icon={copiedSummary ? Check : Copy}
                          className="px-2 py-1 text-[9px] h-auto"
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

                    {/* Risk Explanation Card (Details) */}
                    <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-2.5">
                      <h4 className="text-xs font-bold font-mono text-accent uppercase tracking-wider flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-accent" />
                        Detailed Risk Assessment
                      </h4>
                      <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                        {aiResult.details}
                      </p>
                    </div>

                    {/* Key Findings Card */}
                    {Array.isArray(aiResult.keyFindings) && aiResult.keyFindings.length > 0 && (
                      <div className="glass-panel border border-slate-800 rounded-xl p-5 space-y-3">
                        <h4 className="text-xs font-bold font-mono text-accent uppercase tracking-wider">
                          Key Audit Findings
                        </h4>
                        <ul className="space-y-2 text-xs font-mono text-slate-350">
                          {aiResult.keyFindings.map((finding, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                              <span>{finding}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Cybersecurity Tip Card */}
                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 flex gap-3 text-xs leading-relaxed text-slate-400">
                      <div className="p-1 rounded bg-accent/10 text-accent self-start shrink-0">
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
                    <HelpCircle className="w-10 h-10 text-slate-650 animate-pulse" />
                    <span>AI explanation unavailable. Enforcing local fallback logs.</span>
                  </div>
                )}
              </div>
            ) : (
              /* TECHNICAL DATA VIEWPORT (SHOW BRAND SIMILARITY & HOMOGRAPHS) */
              <div className="space-y-6 animate-fade-in lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0">
                
                {/* Left side metrics (Col 8) */}
                <div className="lg:col-span-8 space-y-6">
                  {/* Risk & Confidence Meters */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Risk Gauge (Circular) */}
                    <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/80 flex flex-col items-center justify-center text-center">
                      <span className="text-xs font-bold text-slate-400 font-mono mb-3 block w-full text-left font-bold">Threat Level Index</span>
                      <RiskGauge score={analysisResult.riskScore} size={130} />
                    </div>

                    {/* Confidence Progress Meter */}
                    <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/80 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-400 font-mono block mb-2 font-bold">Scan Confidence</span>
                        <div className="text-3xl font-extrabold font-mono text-white mb-2">{analysisResult.confidence}%</div>
                        <p className="text-[10px] text-slate-500 font-mono">Consensus among scanning cores.</p>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-900">
                        <div 
                          className={`h-full rounded-full transition-all duration-1005 ${getConfidenceColor(analysisResult.confidence)}`}
                          style={{ width: `${analysisResult.confidence}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Threat Engines Grids */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Google Safe Browsing */}
                    <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold block mb-1.5">Google Safe Browsing</span>
                      {analysisResult.googleSafeBrowsing?.status === 'unavailable' ? (
                        <span className="text-xs text-slate-500 font-semibold font-mono">Status: Unavailable</span>
                      ) : analysisResult.googleSafeBrowsing?.isSafe ? (
                        <span className="text-xs text-success font-semibold flex items-center gap-1 font-sans font-semibold">
                          <ShieldCheck className="w-4 h-4 animate-pulse" /> Clean (No Threats)
                        </span>
                      ) : (
                        <div className="space-y-1">
                          <span className="text-xs text-danger font-bold flex items-center gap-1">
                            <ShieldAlert className="w-4 h-4 animate-pulse" /> Unsafe Site Flagged
                          </span>
                          <p className="text-[10px] text-slate-450 font-mono">Type: {analysisResult.googleSafeBrowsing?.threatType || 'N/A'}</p>
                        </div>
                      )}
                    </div>

                    {/* VirusTotal */}
                    <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold block mb-1.5">VirusTotal Registry</span>
                      {analysisResult.virusTotal?.status === 'unavailable' ? (
                        <span className="text-xs text-slate-500 font-semibold font-mono">Status: Unavailable</span>
                      ) : (
                        <div className="space-y-1 text-xs">
                          <p className="text-slate-350 font-semibold">
                            Detections: <span className={(analysisResult.virusTotal?.maliciousCount || 0) > 0 ? "text-danger font-bold animate-pulse" : "text-success font-semibold"}>
                              {analysisResult.virusTotal?.maliciousCount || 0} / {(analysisResult.virusTotal?.maliciousCount || 0) + (analysisResult.virusTotal?.harmlessCount || 0) + (analysisResult.virusTotal?.undetectedCount || 0)}
                            </span>
                          </p>
                          <p className="text-[10px] text-slate-450 font-mono">Reputation: {analysisResult.virusTotal?.communityReputation || 0}</p>
                        </div>
                      )}
                    </div>

                    {/* Brand Similarity spoof check (Task Brand Similarity Result) */}
                    <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold block mb-1.5">Brand Similarity</span>
                      {analysisResult.brandSimilarity?.similar ? (
                        <div className="space-y-0.5">
                          <span className="text-xs text-danger font-bold flex items-center gap-1 font-sans">
                            <ShieldAlert className="w-4 h-4 animate-pulse" /> Phishing Typosquat
                          </span>
                          <p className="text-[9px] text-slate-450 font-mono">Imitates: "{analysisResult.brandSimilarity?.brand || 'N/A'}"</p>
                        </div>
                      ) : (
                        <span className="text-xs text-success font-semibold flex items-center gap-1 font-sans">
                          <ShieldCheck className="w-4 h-4" /> Official Domain Match
                        </span>
                      )}
                    </div>

                    {/* Homograph spoof check */}
                    <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold block mb-1.5">IDN Homograph Spoof</span>
                      {analysisResult.homograph?.risk ? (
                        <div className="space-y-0.5">
                          <span className="text-xs text-danger font-bold flex items-center gap-1 font-sans">
                            <ShieldAlert className="w-4 h-4 animate-pulse" /> Spoofing Risk
                          </span>
                          <p className="text-[9px] text-slate-450 font-mono">Contains mixed character alphabets</p>
                        </div>
                      ) : (
                        <span className="text-xs text-success font-semibold flex items-center gap-1 font-sans">
                          <ShieldCheck className="w-4 h-4" /> Valid Character Mapping
                        </span>
                      )}
                    </div>

                    {/* SSL Verification */}
                    <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 col-span-1 sm:col-span-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold block mb-1.5">SSL Certificate Validity</span>
                      {analysisResult.ssl?.status === 'unavailable' || analysisResult.ssl?.error ? (
                        <span className="text-xs text-slate-500 font-semibold font-mono">Status: Unavailable</span>
                      ) : (
                        <div className="space-y-1 text-xs text-slate-350 font-mono">
                          <p className="flex items-center gap-1 font-semibold text-slate-200 font-sans">
                            {analysisResult.ssl?.valid ? (
                              <span className="text-success flex items-center gap-0.5"><Lock className="w-3.5 h-3.5" /> Certificate Valid</span>
                            ) : (
                              <span className="text-danger flex items-center gap-0.5"><AlertTriangle className="w-3.5 h-3.5 animate-pulse" /> Insecure / Invalid Cert</span>
                            )}
                          </p>
                          <p className="text-[10px] truncate">Issuer: {analysisResult.ssl?.issuer || 'N/A'}</p>
                          <p className="text-[10px]">Valid Until: {analysisResult.ssl?.validTo ? new Date(analysisResult.ssl.validTo).toLocaleDateString() : 'N/A'} ({analysisResult.ssl?.daysRemaining || 0} days remaining)</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Reasons list */}
                  {analysisResult.reasons && analysisResult.reasons.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold font-mono uppercase text-danger tracking-widest">
                        Technical Diagnostics Failed Logs ({analysisResult.reasons.length})
                      </h4>
                      <ul className="space-y-2 font-mono text-xs text-slate-450 bg-slate-950/40 p-4 rounded-xl border border-slate-900 list-disc pl-5">
                        {analysisResult.reasons.map((reason, idx) => (
                          <li key={idx} className="leading-relaxed">{reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Right side timeline (Col 4) */}
                <div className="lg:col-span-4 mt-6 lg:mt-0">
                  <SecurityTimeline steps={timelineSteps} />

                  {/* Domain Registration Details */}
                  <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 mt-4">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold block mb-2">Domain Registration Details</span>
                    {analysisResult.domainInfo?.status === 'unavailable' ? (
                      <span className="text-xs text-slate-500 font-semibold font-mono">Status: Unavailable</span>
                    ) : (
                      <div className="space-y-1 text-xs text-slate-350 font-mono">
                        <p className="font-semibold text-slate-200 flex items-center gap-1 font-sans mb-1">
                          <Calendar className="w-3.5 h-3.5 text-accent" />
                          Age: <span className={(analysisResult.domainInfo?.domainAgeDays || 0) < 30 ? "text-warning font-bold animate-pulse" : "text-success font-bold"}>
                            {analysisResult.domainInfo?.domainAgeDays || 0} days old
                          </span>
                        </p>
                        <p className="text-[10px] truncate">Registrar: {analysisResult.domainInfo?.registrar || 'N/A'}</p>
                        <p className="text-[10px]">Registered: {analysisResult.domainInfo?.registrationDate || 'N/A'}</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}

          </div>
        ) : null}
      </Modal>

      {/* OVERRIDE WARNING CONFIRMATION MODAL (TASK BLOCK LINK OPENING) */}
      <Modal
        isOpen={showOverrideConfirm}
        onClose={() => setShowOverrideConfirm(false)}
        title="Vulnerability Bypass Security Override"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowOverrideConfirm(false)}>
              Cancel Navigation
            </Button>
            <Button 
              variant="danger" 
              size="sm" 
              onClick={executeRiskOverride} 
              disabled={!understandRiskChecked}
              icon={ExternalLink}
            >
              Understand Risk & Open
            </Button>
          </>
        }
      >
        <div className="space-y-4 font-sans text-xs md:text-sm text-slate-350 leading-relaxed">
          <div className="flex items-start gap-4 p-4 rounded-xl bg-danger/10 border border-danger/30 text-danger">
            <ShieldAlert className="w-10 h-10 shrink-0 mt-0.5 animate-pulse" />
            <div className="space-y-1">
              <span className="font-extrabold block text-sm uppercase tracking-wide">Threat Warnings High Risk</span>
              <p className="text-xs text-slate-300">
                SafeQR Shield Engine has classified this destination link as host-phishing, credentials-harvesting, or cyber-fraudulent. Bypassing security protocols creates severe local system threats.
              </p>
            </div>
          </div>

          <p>
            SafeQR aggregates structural features, WHOIS dates, and TLS socket validations. Bypassing these barriers puts you at direct risk of credential theft, session hijacking, or automated malware payloads.
          </p>

          <label className="flex items-start gap-3 p-3 bg-slate-900 border border-slate-850 rounded-xl cursor-pointer group">
            <input 
              type="checkbox" 
              checked={understandRiskChecked}
              onChange={(e) => setUnderstandRiskChecked(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-slate-800 bg-slate-900 text-danger focus:ring-danger focus:ring-offset-secondary-dark"
            />
            <div className="space-y-0.5 select-none">
              <span className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">Acknowledge Impersonation Risk</span>
              <p className="text-[10px] text-slate-400">
                I understand that this link has failed diagnostics and I accept all security risks of direct navigation.
              </p>
            </div>
          </label>
        </div>
      </Modal>
    </div>
  );
};

export default Scanner;
