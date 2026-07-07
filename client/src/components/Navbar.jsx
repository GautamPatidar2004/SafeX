import React from 'react';
import { Menu, ShieldCheck, QrCode, Cpu } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from './Button';

const Navbar = ({ toggleSidebar }) => {
  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 h-16 glass-navbar z-30 flex items-center justify-between px-6">
      {/* Left section: Mobile menu toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-success animate-pulse" />
          <span className="text-xs font-semibold text-slate-300 font-mono tracking-wider">
            SHIELD-ENGINE: ACTIVE
          </span>
        </div>
      </div>

      {/* Right section: Quick action & details */}
      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 border border-slate-800 bg-slate-950/40 px-3 py-1.5 rounded-lg">
          <Cpu className="w-3.5 h-3.5 text-accent" />
          <span>Scanner Engine: v1.0.0</span>
        </div>

        <Link to="/scanner">
          <Button 
            variant="accent" 
            size="sm" 
            icon={QrCode}
          >
            Scan Now
          </Button>
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
