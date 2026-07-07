import React from 'react';
import { Camera, Cpu } from 'lucide-react';

const CameraLoader = () => {
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-secondary-dark/80 backdrop-blur-xs p-6 text-center space-y-4">
      {/* Visual rotating scanner spinner */}
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-slate-800 border-t-accent animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center text-accent">
          <Camera className="w-6 h-6 animate-pulse" />
        </div>
      </div>
      
      <div>
        <p className="text-sm font-bold text-white tracking-wide">Acquiring Video Stream</p>
        <p className="text-slate-400 text-xs mt-1 animate-pulse flex items-center justify-center gap-1">
          <Cpu className="w-3.5 h-3.5 text-accent animate-spin [animation-duration:3s]" />
          Booting secure camera container...
        </p>
      </div>
    </div>
  );
};

export default CameraLoader;
