import React, { useRef } from 'react';
import { Camera, Maximize2, Upload, FileImage, ShieldAlert } from 'lucide-react';
import CameraLoader from './CameraLoader';

const ScannerCamera = ({ 
  elementId = 'qr-scanner-viewport',
  isScanning,
  loading,
  status,
  onFileUpload
}) => {
  const fileInputRef = useRef(null);

  const handleZoneClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const showPlaceholder = !isScanning && !loading;

  return (
    <div className="w-full aspect-video sm:aspect-square md:max-w-xl glass-panel border border-slate-700/50 rounded-2xl p-2 relative overflow-hidden scanner-glow shadow-2xl flex flex-col justify-between">
      
      {/* Laser Scanning Line Animation when active */}
      {isScanning && status === 'Scanning...' && (
        <div className="scanning-line z-20" />
      )}

      {/* Cyber Corner Design Brackets */}
      <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-accent z-20 pointer-events-none" />
      <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-accent z-20 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-accent z-20 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-accent z-20 pointer-events-none" />

      {/* Stream loading spinner overlay */}
      {loading && <CameraLoader />}

      {/* Viewport container. This must remain completely empty of React-managed children
          to prevent React DOM reconciliation exceptions when html5-qrcode manipulates the DOM. */}
      <div 
        id={elementId} 
        className={`w-full h-full rounded-xl overflow-hidden bg-slate-950/80 flex items-center justify-center relative min-h-[250px] ${
          showPlaceholder ? 'hidden' : 'block'
        }`}
      />

      {/* Placeholder displayed as a sibling when camera is not running (Image Upload Dropzone) */}
      {showPlaceholder && (
        <div 
          onClick={handleZoneClick}
          className="w-full h-full rounded-xl bg-slate-950/80 flex flex-col items-center justify-center text-center space-y-4 p-8 z-10 cursor-pointer hover:bg-slate-900/35 transition-all duration-300 group select-none min-h-[250px]"
        >
          <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-750 text-slate-400 group-hover:text-accent group-hover:border-accent/40 group-hover:shadow-glow transition-all duration-300">
            <Upload className="w-8 h-8 group-hover:scale-105 transition-transform" />
          </div>
          <div>
            <p className="text-sm font-bold text-white group-hover:text-accent transition-colors">
              Acquire QR via Camera or File Upload
            </p>
            <p className="text-slate-400 text-xs max-w-xs mt-1 leading-relaxed">
              Click **Start Scan** below to use camera feed OR click here to upload a QR code image (PNG, JPG, JPEG).
            </p>
          </div>
          
          {/* Hidden Input File */}
          {onFileUpload && (
            <input
              type="file"
              ref={fileInputRef}
              onChange={onFileUpload}
              accept="image/png, image/jpeg, image/jpg"
              className="hidden"
            />
          )}
        </div>
      )}

      {/* Optical Frame indicator */}
      {isScanning && (
        <div className="absolute bottom-3 right-3 p-1.5 rounded bg-slate-900/80 border border-slate-750 text-slate-400 z-20 hover:text-white transition-colors cursor-pointer">
          <Maximize2 className="w-4 h-4" />
        </div>
      )}
    </div>
  );
};

export default ScannerCamera;
