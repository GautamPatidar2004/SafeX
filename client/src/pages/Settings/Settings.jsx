import React, { useState } from 'react';
import { 
  Moon, 
  Bell, 
  KeyRound, 
  Info, 
  Save, 
  Lock,
  Flame
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import Button from '../../components/Button';
import { useSecurity } from '../../context/SecurityContext';

const Settings = () => {
  const { demoMode, setDemoMode } = useSecurity();

  const [notifications, setNotifications] = useState({
    onMalicious: true,
    onSuspicious: true,
    digest: false,
    soundAlert: true
  });

  const [apiKeys, setApiKeys] = useState({
    safeBrowsing: '••••••••••••••••••••••••••••••••',
    virusTotal: '••••••••••••••••••••••••••••••••',
    aiGemini: ''
  });

  const handleNotifyChange = (key) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div>
      <PageHeader 
        title="Configuration Settings" 
        subtitle="Manage scanning parameters, set notification preferences, and provision external integration API keys."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Settings Form Categories (Col 8) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Demo Settings (FEATURE 18) */}
          <div className="glass-panel border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 tracking-wider uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-2">
              <Flame className="w-4 h-4 text-warning" />
              Demo Settings (Off-Grid Mode)
            </h3>
            <p className="text-slate-400 text-xs mb-4">
              Internet connections can be unstable during live hackathon presentations. Enable **Demo Mode** to bypass backend server requests and run off-grid scans using local data profiles.
            </p>
            
            <div className="flex items-center justify-between p-3.5 bg-slate-900 border border-slate-805 rounded-xl max-w-md">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-200 font-mono">Off-Grid Scan Simulation</span>
                <p className="text-[10px] text-slate-400">Bypasses API requests and returns mock reports</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={demoMode}
                  onChange={(e) => setDemoMode(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-slate-800 rounded-full peer peer-focus:ring-1 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-400 after:border-slate-350 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary peer-checked:after:bg-accent" />
              </label>
            </div>
          </div>

          {/* Theme Settings */}
          <div className="glass-panel border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 tracking-wider uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-2">
              <Moon className="w-4 h-4 text-accent" />
              Theme Configuration
            </h3>
            <p className="text-slate-400 text-xs mb-4">
              Select your dashboard visual theme. Cyberdark theme is optimized for visual auditing clarity and reduced glare.
            </p>
            <div className="flex gap-4">
              <button 
                type="button"
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-primary/10 border border-primary/40 text-accent font-mono"
              >
                <div className="w-3 h-3 rounded-full bg-accent" />
                <span>Cyberdark Theme (Default Enforced)</span>
              </button>
              <button 
                type="button"
                disabled
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-slate-900/40 border border-slate-800 text-slate-500 font-mono cursor-not-allowed"
              >
                <div className="w-3 h-3 rounded-full bg-slate-650" />
                <span>Light Theme</span>
              </button>
            </div>
          </div>

          {/* Notifications Settings */}
          <div className="glass-panel border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 tracking-wider uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-2">
              <Bell className="w-4 h-4 text-accent" />
              Notification Settings
            </h3>
            <div className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={notifications.onMalicious}
                  onChange={() => handleNotifyChange('onMalicious')}
                  className="mt-1 w-4 h-4 rounded border-slate-800 bg-slate-900 text-primary focus:ring-primary focus:ring-offset-secondary-dark"
                />
                <div>
                  <span className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">Immediate Hostile Intervention Alerts</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">Trigger fullscreen blocking overlay immediately when a malicious QR URL is detected.</p>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={notifications.onSuspicious}
                  onChange={() => handleNotifyChange('onSuspicious')}
                  className="mt-1 w-4 h-4 rounded border-slate-800 bg-slate-900 text-primary focus:ring-primary focus:ring-offset-secondary-dark"
                />
                <div>
                  <span className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">Suspicious Warning Indicators</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">Render inline notice flags for URLs with mediocre trust ratings or recently registered domains.</p>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={notifications.digest}
                  onChange={() => handleNotifyChange('digest')}
                  className="mt-1 w-4 h-4 rounded border-slate-800 bg-slate-900 text-primary focus:ring-primary focus:ring-offset-secondary-dark"
                />
                <div>
                  <span className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">Weekly Security Reports</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">Receive summary digest email outlining scanned activities, threats mitigated, and threat engine updates.</p>
                </div>
              </label>
            </div>
          </div>

          {/* API Keys Configuration */}
          <div className="glass-panel border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 tracking-wider uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-accent" />
              API Integrations
            </h3>
            <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg text-[11px] text-slate-400 mb-6 flex gap-2">
              <Lock className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <span>
                To configure live threat checks, supply API keys here. Provided credentials will be saved securely to the backend <code>.env</code> file.
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold font-mono uppercase text-slate-400 mb-1.5">
                  Google Safe Browsing API Key
                </label>
                <input
                  type="password"
                  placeholder="Enter Google Safe Browsing Key"
                  value={apiKeys.safeBrowsing}
                  onChange={(e) => setApiKeys({ ...apiKeys, safeBrowsing: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-805 rounded-lg py-2.5 px-3 text-xs text-slate-300 placeholder-slate-650 focus:outline-none focus:border-accent font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold font-mono uppercase text-slate-400 mb-1.5">
                  VirusTotal API Key
                </label>
                <input
                  type="password"
                  placeholder="Enter VirusTotal API Key"
                  value={apiKeys.virusTotal}
                  onChange={(e) => setApiKeys({ ...apiKeys, virusTotal: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-805 rounded-lg py-2.5 px-3 text-xs text-slate-300 placeholder-slate-650 focus:outline-none focus:border-accent font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold font-mono uppercase text-slate-400 mb-1.5">
                  Gemini API Key
                </label>
                <input
                  type="password"
                  placeholder="Enter OpenAI / Gemini API Key"
                  value={apiKeys.aiGemini}
                  onChange={(e) => setApiKeys({ ...apiKeys, aiGemini: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-805 rounded-lg py-2.5 px-3 text-xs text-slate-300 placeholder-slate-650 focus:outline-none focus:border-accent font-mono transition-colors"
                />
              </div>
            </div>

            <div className="mt-6 border-t border-slate-800/80 pt-4 flex justify-end">
              <Button variant="primary" size="sm" icon={Save}>
                Save Credentials
              </Button>
            </div>
          </div>

        </div>

        {/* Informative Side Panel (Col 4) */}
        <div className="lg:col-span-4">
          <div className="glass-panel border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 tracking-wider uppercase font-mono border-b border-slate-800 pb-2 flex items-center gap-2">
              <Info className="w-4 h-4 text-accent" />
              About SafeQR
            </h3>
            
            <div className="space-y-4 text-xs">
              <div className="flex justify-between border-b border-slate-850 pb-2">
                <span className="text-slate-400 font-mono">App Version:</span>
                <span className="text-white font-bold font-mono">v1.0.0-mvp</span>
              </div>
              <div className="flex justify-between border-b border-slate-850 pb-2">
                <span className="text-slate-400 font-mono">Database Status:</span>
                <span className="text-success font-bold font-mono">Standby</span>
              </div>
              <div className="flex justify-between border-b border-slate-850 pb-2">
                <span className="text-slate-400 font-mono">React Core:</span>
                <span className="text-slate-300 font-mono">v19.2</span>
              </div>
              <div className="flex justify-between border-b border-slate-850 pb-2">
                <span className="text-slate-400 font-mono">Vite Bundler:</span>
                <span className="text-slate-300 font-mono">v8.1</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-mono">OS Platform:</span>
                <span className="text-slate-300 font-mono">Windows Build</span>
              </div>
              
              <div className="p-3 bg-slate-900 border border-slate-805 rounded-lg text-[10px] text-slate-450 leading-relaxed font-mono mt-4">
                SafeQR Scanner compiles decoded link parameters and submits transaction telemetry payloads to independent security sandbox contexts. Standard cybersecurity protocols are enforced.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
