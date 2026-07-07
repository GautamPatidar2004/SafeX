import React from 'react';
import { ShieldCheck, Heart } from 'lucide-react';

const Footer = ({ className = '' }) => {
  return (
    <footer className={`border-t border-slate-800 bg-secondary-dark/40 py-6 px-6 ${className}`}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        {/* Branding */}
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-accent" />
          <span className="font-semibold text-white">SafeQR</span>
          <span>© {new Date().getFullYear()} SafeQR Inc. All rights reserved.</span>
        </div>

        {/* Links */}
        <div className="flex items-center gap-6">
          <a href="#terms" className="hover:text-accent transition-colors">Terms of Service</a>
          <a href="#privacy" className="hover:text-accent transition-colors">Privacy Policy</a>
          <a href="#security" className="hover:text-accent transition-colors">Vulnerability Disclosure</a>
        </div>

        {/* Authorship */}
        <div className="flex items-center gap-1 text-[10px] font-mono">
          <span>SECURED BY</span>
          <span className="text-accent font-bold">SafeQR Shield Engine</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
