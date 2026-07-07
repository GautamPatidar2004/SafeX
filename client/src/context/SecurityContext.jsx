import React, { createContext, useContext, useState, useEffect } from 'react';

const SecurityContext = createContext(undefined);

export const SecurityProvider = ({ children }) => {
  const [scanHistory, setScanHistory] = useState([]);
  const [demoMode, setDemoMode] = useState(false); // Global Demo Mode Toggle
  const [globalStats, setGlobalStats] = useState({
    total: 0,
    safe: 0,
    suspicious: 0,
    malicious: 0,
    avgRiskScore: 0
  });

  // Load history from localStorage or seed initial mock data
  useEffect(() => {
    const localData = localStorage.getItem('safeqr_history');
    if (localData) {
      try {
        const parsed = JSON.parse(localData);
        setScanHistory(parsed);
        calculateStats(parsed);
      } catch (e) {
        console.error('Failed to parse local history data, seeding defaults.', e);
        seedDefaultHistory();
      }
    } else {
      seedDefaultHistory();
    }
  }, []);

  const seedDefaultHistory = () => {
    const mockHistory = [
      {
        id: 'h-01',
        date: '2026-07-06 14:32:11',
        url: 'https://paypal-security-update.com/login',
        riskScore: 92,
        status: 'Malicious',
        threatType: 'Phishing Page (Fake Payment Portal)',
        engineMatches: 'Google Safe Browsing (Detected), VirusTotal (8/90 detections)',
        analysis: 'This URL matches known patterns of a fraudulent login screen mimicking PayPal. It attempts to harvest credit cards and account credentials.'
      },
      {
        id: 'h-02',
        date: '2026-07-06 12:15:04',
        url: 'https://github.com/trending',
        riskScore: 2,
        status: 'Safe',
        threatType: 'None',
        engineMatches: 'Clean',
        analysis: 'Reputable development repository host. No active threats or malicious code patterns detected.'
      },
      {
        id: 'h-03',
        date: '2026-07-05 18:44:30',
        url: 'https://free-crypto-giveaway-airdrop.xyz',
        riskScore: 78,
        status: 'Suspicious',
        threatType: 'Deceptive Crypto Scam Site',
        engineMatches: 'VirusTotal (2/90 detections)',
        analysis: 'Domain registered recently. Employs highly manipulative language promising free financial distributions, typical of phishing/drainer activities.'
      }
    ];
    setScanHistory(mockHistory);
    localStorage.setItem('safeqr_history', JSON.stringify(mockHistory));
    calculateStats(mockHistory);
  };

  const calculateStats = (historyList) => {
    if (!historyList || historyList.length === 0) {
      setGlobalStats({
        total: 0,
        safe: 0,
        suspicious: 0,
        malicious: 0,
        avgRiskScore: 0
      });
      return;
    }

    const total = historyList.length;
    const safe = historyList.filter(h => h.status.toLowerCase() === 'safe').length;
    const suspicious = historyList.filter(h => h.status.toLowerCase() === 'suspicious').length;
    const malicious = historyList.filter(h => h.status.toLowerCase() === 'malicious' || h.status.toLowerCase() === 'high risk').length;
    
    // Average Risk Score
    const totalScore = historyList.reduce((sum, item) => sum + (item.riskScore || 0), 0);
    const avgRiskScore = Math.round(totalScore / total);

    setGlobalStats({
      total,
      safe,
      suspicious,
      malicious,
      avgRiskScore
    });
  };

  const addScan = (scanItem) => {
    const newItem = {
      id: `h-${Date.now()}`,
      date: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ...scanItem
    };

    setScanHistory(prev => {
      const updated = [newItem, ...prev];
      localStorage.setItem('safeqr_history', JSON.stringify(updated));
      calculateStats(updated);
      return updated;
    });
  };

  const deleteScan = (id) => {
    setScanHistory(prev => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem('safeqr_history', JSON.stringify(updated));
      calculateStats(updated);
      return updated;
    });
  };

  const clearHistory = () => {
    setScanHistory([]);
    localStorage.removeItem('safeqr_history');
    calculateStats([]);
  };

  const exportHistoryJson = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(scanHistory, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `safeqr_scan_history_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      console.error('Failed to export history logs to JSON', e);
    }
  };

  return (
    <SecurityContext.Provider value={{ 
      scanHistory, 
      demoMode, 
      setDemoMode,
      globalStats, 
      addScan, 
      deleteScan, 
      clearHistory, 
      exportHistoryJson 
    }}>
      {children}
    </SecurityContext.Provider>
  );
};

export const useSecurity = () => {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurity must be used inside a SecurityProvider');
  }
  return context;
};
