import React, { useState } from 'react';
import { 
  Clock, 
  Globe, 
  Search, 
  SlidersHorizontal, 
  Eye, 
  ShieldCheck, 
  ShieldAlert, 
  Trash2,
  Info,
  Download,
  AlertOctagon,
  ArrowUpDown
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import { useSecurity } from '../../context/SecurityContext';

const History = () => {
  const { scanHistory, deleteScan, clearHistory, exportHistoryJson } = useSecurity();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'risk-desc' | 'risk-asc'
  const [selectedScan, setSelectedScan] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  // Status Badge Mapping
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

  // 1. Filter logic
  const filteredData = scanHistory.filter((item) => {
    const matchesSearch = item.url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' 
      ? true 
      : statusFilter === 'Malicious'
      ? item.status.toLowerCase() === 'malicious' || item.status.toLowerCase() === 'high risk'
      : item.status.toLowerCase() === statusFilter.toLowerCase();
    
    return matchesSearch && matchesStatus;
  });

  // 2. Sort logic
  const sortedData = [...filteredData].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.date) - new Date(a.date);
    }
    if (sortBy === 'oldest') {
      return new Date(a.date) - new Date(b.date);
    }
    if (sortBy === 'risk-desc') {
      return b.riskScore - a.riskScore;
    }
    if (sortBy === 'risk-asc') {
      return a.riskScore - b.riskScore;
    }
    return 0;
  });

  const handleClearHistory = () => {
    clearHistory();
    setConfirmClear(false);
  };

  return (
    <div>
      <PageHeader 
        title="Audit Logs & History" 
        subtitle="Chronological record of scanned QR coordinates, threat detections, and containment logs."
        action={
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={exportHistoryJson} 
              icon={Download}
              disabled={scanHistory.length === 0}
            >
              Export JSON
            </Button>
            <Button 
              variant="danger" 
              size="sm" 
              onClick={() => setConfirmClear(true)} 
              icon={Trash2}
              disabled={scanHistory.length === 0}
            >
              Wipe Database
            </Button>
          </div>
        }
      />

      {/* Filter, Search, and Sort controls */}
      <div className="glass-panel border border-slate-800 rounded-xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search logs by URL or domain name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-805 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-550 focus:outline-none focus:border-accent transition-colors"
          />
        </div>

        {/* Filters and Sorting */}
        <div className="flex flex-wrap items-center gap-4">
          {/* Status Filter buttons */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filter:
            </span>
            <div className="flex gap-1 bg-slate-950/40 border border-slate-850 p-1 rounded-lg">
              {['All', 'Safe', 'Suspicious', 'Malicious'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold font-mono transition-all ${
                    statusFilter === status 
                      ? 'bg-primary text-white shadow-sm' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {status.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Select */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" />
              Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-900 border border-slate-805 text-slate-350 text-xs font-mono py-2 px-3 rounded-lg focus:outline-none focus:border-accent transition-colors cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="risk-desc">Highest Risk</option>
              <option value="risk-asc">Lowest Risk</option>
            </select>
          </div>
        </div>
      </div>

      {/* Logs Table Container */}
      <div className="glass-panel border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/40 border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-widest font-mono">
                <th className="px-6 py-4">Scan Date</th>
                <th className="px-6 py-4">Website Destination</th>
                <th className="px-6 py-4">Risk Index</th>
                <th className="px-6 py-4">Threat Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {sortedData.length > 0 ? (
                sortedData.map((item) => (
                  <tr 
                    key={item.id}
                    className="hover:bg-slate-800/20 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-mono">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-650" />
                        <span>{item.date}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-200">
                      <div className="flex items-center gap-2 max-w-xs sm:max-w-md md:max-w-lg truncate">
                        <Globe className="w-4 h-4 text-slate-500 shrink-0" />
                        <span className="truncate font-mono text-xs hover:text-accent cursor-pointer">{item.url}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                      {getRiskScoreBadge(item.riskScore)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          icon={Eye} 
                          onClick={() => setSelectedScan(item)}
                        >
                          Audit
                        </Button>
                        <button
                          onClick={() => deleteScan(item.id)}
                          className="p-2 rounded-lg text-slate-500 hover:text-danger hover:bg-red-500/10 border border-transparent hover:border-danger/10 transition-all focus:outline-none"
                          aria-label="Delete entry"
                          title="Delete from local database"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center text-slate-500 text-sm font-mono flex flex-col items-center justify-center gap-3">
                    <AlertOctagon className="w-8 h-8 text-slate-600 animate-bounce" />
                    <span>No scan logs match the current search query or status filter.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Wipe Modal */}
      <Modal
        isOpen={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Wipe Audit Logs Database?"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmClear(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleClearHistory}>Yes, Delete All</Button>
          </>
        }
      >
        <div className="flex items-start gap-4 p-2 text-slate-350 text-sm leading-relaxed">
          <AlertOctagon className="w-10 h-10 text-danger shrink-0 animate-pulse" />
          <div className="space-y-2">
            <p className="font-bold text-white">This action cannot be undone.</p>
            <p>You are about to delete all historic threat detection scans saved in this browser's local sandbox storage. Ensure you export configuration records beforehand if needed.</p>
          </div>
        </div>
      </Modal>

      {/* Audit Detail Modal */}
      <Modal
        isOpen={selectedScan !== null}
        onClose={() => setSelectedScan(null)}
        title="Audit Logs Intelligence Report"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-[10px] text-slate-500 font-mono">Log ID: {selectedScan?.id}</span>
            <Button variant="secondary" onClick={() => setSelectedScan(null)}>
              Dismiss Report
            </Button>
          </div>
        }
      >
        {selectedScan && (
          <div className="space-y-6 font-sans">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block font-bold">Target URL</span>
                <p className="text-xs font-mono text-white break-all">{selectedScan.url}</p>
              </div>
              <div className="shrink-0 flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[10px] block text-slate-500 font-mono uppercase tracking-widest font-bold">Risk Score</span>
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
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-slate-300 text-xs md:text-sm leading-relaxed">
                {selectedScan.analysis}
              </div>
            </div>

            {/* Analysis details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-xs">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold mb-1">Threat Classification</span>
                <p className="text-sm font-semibold text-white">{selectedScan.threatType}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-xs">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold mb-1">Security Engine Triggers</span>
                <p className="text-sm font-semibold text-white">{selectedScan.engineMatches}</p>
              </div>
            </div>

            {/* Warning Advice */}
            {selectedScan.status.toLowerCase() !== 'safe' ? (
              <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 flex gap-3 text-xs leading-relaxed text-slate-400">
                <div className="p-2 rounded-lg bg-danger/10 text-danger self-start">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white mb-0.5">Vulnerability Remediation Warning</h4>
                  <p>
                    This endpoint is flagged as hostile. SafeQR Shield Engine blocked browser redirection. Direct navigation is not recommended.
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
                    This endpoint has passed full telemetry checks. Redirection safe.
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

export default History;
