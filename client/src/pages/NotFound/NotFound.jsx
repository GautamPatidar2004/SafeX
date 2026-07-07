import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home, ArrowLeft } from 'lucide-react';
import Button from '../../components/Button';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-secondary-dark flex flex-col items-center justify-center p-6 text-center selection:bg-primary selection:text-white">
      {/* Background Ambient Glow */}
      <div className="absolute w-96 h-96 bg-danger/5 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Technical Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 max-w-md w-full space-y-6">
        {/* Modern Illustration (Shield Alert with Ring) */}
        <div className="flex justify-center">
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* Pulsing red ring */}
            <div className="absolute inset-0 rounded-full border border-danger/25 animate-ping [animation-duration:2.5s]" />
            <div className="absolute inset-4 rounded-full border border-danger/40 animate-pulse" />
            
            {/* Central Badge */}
            <div className="relative w-20 h-20 rounded-2xl bg-danger/10 border border-danger/30 flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.2)]">
              <ShieldAlert className="w-10 h-10 text-danger" />
            </div>
          </div>
        </div>

        {/* Text Details */}
        <div className="space-y-2">
          <span className="text-sm font-bold font-mono text-danger uppercase tracking-widest">
            ERROR CODE: 404_ROUTE_COMPROMISED
          </span>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Outside Scanned Perimeter
          </h1>
          <p className="text-slate-400 text-xs md:text-sm leading-relaxed max-w-sm mx-auto">
            The target resource or navigation route is not defined in the SafeQR configuration database. Check link parameters and retry scan.
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-4 flex justify-center">
          <Link to="/">
            <Button variant="primary" size="md" icon={Home}>
              Return to Safety
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
