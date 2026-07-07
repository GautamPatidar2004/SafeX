import React from 'react';
import { 
  Play, 
  Square, 
  SwitchCamera, 
  Zap, 
  ZapOff 
} from 'lucide-react';
import Button from './Button';

const ScannerControls = ({
  isScanning,
  hasMultipleCameras,
  torchSupported,
  torchOn,
  onStart,
  onStop,
  onSwitch,
  onToggleTorch,
  disabled
}) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 p-4 bg-slate-950/30 border border-slate-900 rounded-2xl w-full max-w-md mx-auto">
      {/* Start / Stop Toggle */}
      {!isScanning ? (
        <Button
          variant="primary"
          size="md"
          onClick={onStart}
          disabled={disabled}
          icon={Play}
          className="flex-1 min-w-[120px]"
        >
          Start Scan
        </Button>
      ) : (
        <Button
          variant="danger"
          size="md"
          onClick={onStop}
          disabled={disabled}
          icon={Square}
          className="flex-1 min-w-[120px]"
        >
          Stop Scan
        </Button>
      )}

      {/* Switch Camera Controls */}
      {hasMultipleCameras && (
        <Button
          variant="secondary"
          size="md"
          onClick={onSwitch}
          disabled={disabled || !isScanning}
          icon={SwitchCamera}
          className="px-4"
          aria-label="Switch Camera"
          title="Switch optical hardware device"
        >
          Switch
        </Button>
      )}

      {/* Torch Flash Controls */}
      {torchSupported && (
        <Button
          variant={torchOn ? "accent" : "outline"}
          size="md"
          onClick={onToggleTorch}
          disabled={disabled || !isScanning}
          icon={torchOn ? Zap : ZapOff}
          className="px-4"
          aria-label="Toggle Flashlight"
          title="Toggle camera flash torch"
        >
          {torchOn ? "Torch On" : "Torch Off"}
        </Button>
      )}
    </div>
  );
};

export default ScannerControls;
