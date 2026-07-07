import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  QrCode, 
  Link2,
  History, 
  ShieldAlert, 
  Settings, 
  ShieldCheck,
  X,
  Home
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Scan QR', path: '/scanner', icon: QrCode },
    { name: 'Link Analyzer', path: '/link-analyzer', icon: Link2 },
    { name: 'History', path: '/history', icon: History },
    { name: 'Threat Reports', path: '/threat-reports', icon: ShieldAlert, isComingSoon: true },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-secondary-dark/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Navigation */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 glass-sidebar transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between`}
      >
        <div>
          {/* Logo / Header */}
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800/60">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20 text-accent">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-lg font-extrabold text-white tracking-wide">
                Safe<span className="text-accent">QR</span>
              </span>
            </div>
            <button 
              onClick={toggleSidebar} 
              className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white focus:outline-none"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-slate-800/30 text-accent border-l-2 border-accent' 
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
                }`
              }
            >
              <Home className="w-4 h-4" />
              <span>Landing Page</span>
            </NavLink>

            <div className="h-px bg-slate-800/60 my-2" />

            {menuItems.map((item) => {
              // Threat Reports doesn't have a configured route in instructions,
              // so we can render it as a custom toggle or route it with state.
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all group ${
                      isActive 
                        ? 'bg-primary/10 text-accent border-l-2 border-accent shadow-glow' 
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                    }`
                  }
                  onClick={() => {
                    // Close sidebar on mobile after clicking
                    if (window.innerWidth < 1024) toggleSidebar();
                  }}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 group-hover:text-accent transition-colors" />
                    <span>{item.name}</span>
                  </div>
                  {item.isComingSoon && (
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                      MOCK
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User profile section at the bottom */}
        <div className="p-4 border-t border-slate-800/60 bg-slate-950/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-secondary-dark font-bold text-sm">
              SE
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Security Engineer</p>
              <p className="text-[10px] text-slate-400 font-mono">role: operator_mvp</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
