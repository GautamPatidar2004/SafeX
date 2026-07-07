import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  ShieldAlert, 
  QrCode, 
  Clock, 
  Globe, 
  Eye,
  Server,
  FileSpreadsheet,
  Gauge,
  Activity,
  History as HistoryIcon,
  Sparkles,
  Info
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import SectionTitle from '../../components/SectionTitle';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import { useSecurity } from '../../context/SecurityContext';

// Simple animated counter for numerical metrics
const AnimatedCounter = ({ value = 0, duration = 800 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (value === 0) {
      setCount(0);
      return;
    }
    
    let start = 0;
    const end = parseInt(value);
    if (isNaN(end)) return;
    if (start === end) {
      setCount(end);
      return;
    }

    const stepTime = Math.max(Math.floor(duration / end), 10); // cap speed at 10ms intervals
    
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count}</span>;
};

const Dashboard = () => {
  const { scanHistory, globalStats } = useSecurity();
  const [selectedScan, setSelectedScan] = useState(null);

  // Stats definition mapping
  const metrics = [
    { 
      title: 'Total Scans', 
      value: globalStats.total, 
      icon: QrCode, 
      trend: 'Scan history active', 
      color: 'primary' 
    },
    { 
      title: 'Safe URLs', 
      value: globalStats.safe, 
      icon: ShieldCheck, 
      trend: `${globalStats.total > 0 ? Math.round((globalStats.safe / globalStats.total) * 100) : 0}% success rate`, 
      color: 'success' 
    },
    { 
      title: 'Suspicious URLs', 
      value: globalStats.suspicious, 
      icon: ShieldAlert, 
      trend: 'Caution required', 
      color: 'warning' 
    },
    { 
      title: 'Malicious Blocks', 
      value: globalStats.malicious, 
      icon: ShieldAlert, 
      trend: 'Immediate interventions', 
      color: 'danger' 
    },
  ];

  const getStatusBadge = (status) => {
    const norm = status ? status.toLowerCase() : '';
    if (norm === 'safe') {
      return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-success/10 text-success border border-success/20">Safe</span>;
    }
    if (norm === 'suspicious') {
      return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-warning/10 text-warning border border-warning/20">Suspicious</span>;
    }
    return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-danger/10 text-danger border border-danger/20 animate-pulse font-bold">High Risk</span>;
  };

  const getRiskScoreBadge = (score) => {
    if (score < 26) return <span className="text-success font-mono font-bold">{score}/100</span>;
    if (score < 61) return <span className="text-warning font-mono font-bold">{score}/100</span>;
    return <span className="text-danger font-mono font-bold">{score}/100</span>;
  };

  // Extract latest scan
  const latestScan = scanHistory && scanHistory.length > 0 ? scanHistory[0] : null;

  return (
    <div className="space-y-8">
      <PageHeader 
        title="Security Command Center" 
        subtitle="Real-time monitoring console for QR code redirections and link profiles."
        action={
          <Link to="/scanner">
            <Button variant="primary" icon={QrCode}>Start Scanning</Button>
          </Link>
        }
      />

      {/* System Status Banner */}
      <div className="glass-panel border-primary/20 bg-primary/5 p-6 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 space-y-1">
          <h2 className="text-lg font-bold text-white">System Status: Operational</h2>
          <p className="text-slate-400 text-xs md:text-sm max-w-xl leading-relaxed">
            SafeQR aggregates structural filters, WHOIS dates, and TLS socket validations locally. System engines are operating normally.
          </p>
        </div>
        <div className="flex items-center gap-3 relative z-10 shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-success border border-success/30 bg-success/5 px-3 py-1.5 rounded-lg font-mono">
            <Server className="w-4 h-4" />
            <span className="font-bold">ENGINE ONLINE</span>
          </div>
        </div>
      </div>

      {/* Metric Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, idx) => (
          <StatCard
            key={idx}
            title={m.title}
            value={<AnimatedCounter value={m.value} />}
            icon={m.icon}
            trend={m.trend}
            trendType={m.color === 'danger' ? 'negative' : m.color === 'success' ? 'positive' : 'neutral'}
            color={m.color}
          />
        ))}
      </div>

      {/* Highlights Section (Gauge and Latest Scan) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Average Risk Gauge Card (Col 4) */}
        <div className="lg:col-span-4 glass-panel border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
          <SectionTitle 
            title="Mean Security Risk" 
            subtitle="Weighted average hazard index calculated across all historic logs."
            className="w-full text-left mb-6"
          />
          <div className="relative w-44 h-44 flex items-center justify-center mb-4">
            <Gauge className="absolute text-slate-800 w-full h-full stroke-1 pointer-events-none" />
            
            {/* SVG circle track loader */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="88"
                cy="88"
                r="70"
                fill="transparent"
                stroke="#1e293b"
                strokeWidth="10"
              />
              <circle
                cx="88"
                cy="88"
                r="70"
                fill="transparent"
                stroke={globalStats.avgRiskScore > 60 ? '#EF4444' : globalStats.avgRiskScore > 25 ? '#F59E0B' : '#10B981'}
                strokeDasharray={2 * Math.PI * 70}
                strokeDashoffset={2 * Math.PI * 70 - (globalStats.avgRiskScore / 100) * 2 * Math.PI * 70}
                strokeLinecap="round"
                strokeWidth="10"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
              <span className="text-3xl font-extrabold text-white">
                <AnimatedCounter value={globalStats.avgRiskScore} />
              </span>
              <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Index Average</span>
            </div>
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2">
            Status Verdict: <span className={`font-bold ${
              globalStats.avgRiskScore > 60 ? 'text-danger' : globalStats.avgRiskScore > 25 ? 'text-warning' : 'text-success'
            }`}>
              {globalStats.avgRiskScore > 60 ? 'HIGH RISK' : globalStats.avgRiskScore > 25 ? 'SUSPICIOUS' : 'SAFE'}
            </span>
          </div>
        </div>

        {/* Latest Scan Audit Report Card (Col 8) */}
        <div className="lg:col-span-8 glass-panel border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <SectionTitle 
              title="Latest Threat Verification" 
              subtitle="Detailed information about the most recent scan audit session."
              className="mb-4"
            />
            {latestScan ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-850 flex flex-col sm:flex-row justify-between gap-4 font-mono">
                  <div className="space-y-1 truncate">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Target URL</span>
                    <p className="text-xs text-white truncate">{latestScan.url}</p>
                  </div>
                  <div className="shrink-0 flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[10px] block text-slate-500 font-bold uppercase tracking-widest">Risk Score</span>
                      {getRiskScoreBadge(latestScan.riskScore)}
                    </div>
                    {getStatusBadge(latestScan.status)}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-950/30 border border-slate-900 text-xs">
                    <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-widest block mb-1">Key Diagnostic</span>
                    <p className="text-slate-300 font-semibold">{latestScan.threatType}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/30 border border-slate-900 text-xs">
                    <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-widest block mb-1">Audit Details</span>
                    <p className="text-slate-350 truncate">{latestScan.analysis}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-xs font-mono flex flex-col items-center justify-center gap-2 border border-dashed border-slate-800 rounded-xl">
                <Info className="w-8 h-8 text-slate-600 animate-pulse" />
                <span>No scan sessions registered yet. Trigger camera or upload files.</span>
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-end border-t border-slate-850 pt-4">
            <Link to="/scanner">
              <Button variant="outline" size="sm" icon={QrCode}>Verify New Link</Button>
            </Link>
          </div>
        </div>

      </div>

      {/* Recent Activity Table */}
      <div className="glass-panel border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <SectionTitle 
            title="Recent Activity Logs" 
            subtitle="Deep threat logs of scanned URL endpoints."
            className="mb-0"
          />
          <Link to="/history">
            <Button variant="secondary" size="sm" icon={FileSpreadsheet}>Manage History Database</Button>
          </Link>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/40 border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-widest font-mono">
                <th className="px-6 py-4">Scan Date</th>
                <th className="px-6 py-4">Target Domain</th>
                <th className="px-6 py-4">Risk Index</th>
                <th className="px-6 py-4">Threat Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {scanHistory.slice(0, 5).map((scan) => (
                <tr 
                  key={scan.id}
                  className="hover:bg-slate-800/20 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-mono">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-600" />
                      <span>{scan.date}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-200">
                    <div className="flex items-center gap-2 max-w-xs sm:max-w-md truncate">
                      <Globe className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="truncate hover:text-accent cursor-pointer font-mono text-xs">{scan.url}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-xs">
                    {getRiskScoreBadge(scan.riskScore)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(scan.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      icon={Eye} 
                      onClick={() => setSelectedScan(scan)}
                    >
                      Audit
                    </Button>
                  </td>
                </tr>
              ))}
              {scanHistory.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500 text-sm">
                    No scan entries cached in local database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Threat Telemetry Detail Modal */}
      <Modal
        isOpen={selectedScan !== null}
        onClose={() => setSelectedScan(null)}
        title="Link Analysis & Threat Intelligence Report"
        footer={
          <Button variant="secondary" onClick={() => setSelectedScan(null)}>
            Close Audit
          </Button>
        }
      >
        {selectedScan && (
          <div className="space-y-6">
            {/* Header info */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Target URL</span>
                <p className="text-sm font-mono text-white break-all">{selectedScan.url}</p>
              </div>
              <div className="shrink-0 flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[10px] block text-slate-500 font-mono uppercase tracking-widest">Risk Score</span>
                  <span className="text-lg font-bold">{getRiskScoreBadge(selectedScan.riskScore)}</span>
                </div>
                <div>
                  {getStatusBadge(selectedScan.status)}
                </div>
              </div>
            </div>

            {/* AI Explanation block */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold font-mono uppercase text-accent tracking-widest flex items-center gap-1.5">
                AI Generated Explanation
              </h4>
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-slate-350 text-xs md:text-sm leading-relaxed">
                {selectedScan.analysis}
              </div>
            </div>

            {/* Analysis details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1">Threat Type</span>
                <p className="text-sm font-semibold text-white">{selectedScan.threatType}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1">Security Engine Triggers</span>
                <p className="text-sm font-semibold text-white">{selectedScan.engineMatches}</p>
              </div>
            </div>

            {/* Security Action Recommendation */}
            {selectedScan.status !== 'Safe' ? (
              <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 flex gap-3 text-xs leading-relaxed text-slate-400">
                <div className="p-2 rounded-lg bg-danger/10 text-danger self-start">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white mb-0.5">Critical Warning Recommendation</h4>
                  <p>
                    This link has failed multiple threat checks. Redirection has been blocked. We highly recommend navigating away from this target.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-success/10 border border-success/20 flex gap-3 text-xs leading-relaxed text-slate-400">
                <div className="p-2 rounded-lg bg-success/10 text-success self-start">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white mb-0.5">Verified Safe Redirection</h4>
                  <p>
                    This endpoint passed structural check sequences. No active threat profiles were flagged by security databases.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Dashboard;
