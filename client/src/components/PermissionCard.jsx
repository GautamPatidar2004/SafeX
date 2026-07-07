import React from 'react';
import { CameraOff, Settings, ShieldAlert, Key } from 'lucide-react';
import Button from './Button';

const PermissionCard = ({ 
  permissionState, 
  onRequestPermission 
}) => {
  const isDenied = permissionState === 'denied';
  const isNotFound = permissionState === 'notfound';
  const isBusy = permissionState === 'busy';

  return (
    <div className="glass-panel border border-slate-800 rounded-2xl p-6 text-center max-w-md mx-auto space-y-5 animate-fade-in shadow-2xl">
      <div className="flex justify-center">
        <div className={`p-4 rounded-2xl bg-danger/10 border border-danger/30 text-danger shadow-glow`}>
          <CameraOff className="w-10 h-10 animate-pulse" />
        </div>
      </div>

      <div>
        <span className="text-[10px] font-bold font-mono text-danger uppercase tracking-widest bg-danger/10 px-2.5 py-0.5 rounded">
          {isDenied ? 'ACCESS BLOCKED' : isNotFound ? 'CAMERA NOT DETECTED' : 'STREAM BUSY'}
        </span>
        <h3 className="text-lg font-bold text-white mt-3">
          {isDenied 
            ? 'Camera Permission Required' 
            : isNotFound 
            ? 'No Camera Hardware Found' 
            : 'Camera Resource Unavailable'}
        </h3>
        
        <p className="text-slate-400 text-xs mt-2 leading-relaxed">
          {isDenied 
            ? 'SafeQR requires access to your device camera to scan QR barcodes directly in the browser container. Grant access to proceed.' 
            : isNotFound 
            ? 'We were unable to locate any active optical capture devices attached to this machine. Ensure your camera is plugged in.' 
            : 'Your camera is currently locked or in use by another application or tab. Close other programs and retry.'}
        </p>
      </div>

      {isDenied && (
        <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-4 text-left space-y-2.5 text-xs font-mono">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center gap-1">
            <Settings className="w-3.5 h-3.5" />
            How to resolve:
          </span>
          <ol className="list-decimal pl-4 space-y-1.5 text-slate-300">
            <li>Click the camera/lock icon in your browser URL address bar.</li>
            <li>Change the permission settings to <span className="text-success font-semibold">"Allow"</span>.</li>
            <li>Refresh the page and trigger scan controls.</li>
          </ol>
        </div>
      )}

      <div className="pt-2 flex justify-center">
        <Button 
          variant="primary" 
          onClick={onRequestPermission}
          icon={Key}
        >
          {isDenied ? 'Retry Initialization' : 'Scan for Hardware'}
        </Button>
      </div>
    </div>
  );
};

export default PermissionCard;
