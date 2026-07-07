import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Gauge, 
  Zap, 
  QrCode, 
  ArrowRight,
  Shield,
  Lock,
  Search
} from 'lucide-react';
import Button from '../../components/Button';
import FeatureCard from '../../components/FeatureCard';
import Footer from '../../components/Footer';

const Home = () => {
  const features = [
    {
      title: 'Safe Scanning',
      description: 'Analyze URL destinations dynamically before opening them in browser containers, neutralizing malicious redirects.',
      icon: ShieldCheck
    },
    {
      title: 'Threat Detection',
      description: 'Identify phishing attempts, fake payment portals, malware domains, and cross-site scripting vulnerabilities instantly.',
      icon: ShieldAlert
    },
    {
      title: 'Risk Analysis',
      description: 'Generate quantitative security risk scores compiled from multi-vector anti-malware APIs and reputation servers.',
      icon: Gauge
    },
    {
      title: 'Fast Results',
      description: 'Engineered for near zero-latency feedback, providing instant risk-mitigation recommendations at the point of scan.',
      icon: Zap
    }
  ];

  return (
    <div className="min-h-screen bg-secondary-dark flex flex-col justify-between selection:bg-primary selection:text-white">
      {/* Landing Navbar */}
      <header className="h-18 glass-navbar sticky top-0 z-40 flex items-center justify-between px-6 md:px-12 w-full">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20 text-accent">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <span className="text-lg font-extrabold text-white tracking-wide">
            Safe<span className="text-accent">QR</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
            Dashboard
          </Link>
          <Link to="/scanner">
            <Button variant="accent" size="sm" icon={QrCode}>
              Scan Code
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative flex-grow flex items-center py-20 px-6 md:px-12 max-w-7xl mx-auto w-full overflow-hidden">
        {/* Background Ambient Glows */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-accent/5 rounded-full blur-[150px] pointer-events-none" />
        
        {/* Technical Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 w-full">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-accent text-xs font-mono mb-6">
              <Lock className="w-3.5 h-3.5" />
              <span>Next-Gen QR Safety MVP</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
              Safe<span className="text-primary">QR</span>
            </h1>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-300 mt-2 tracking-wide">
              Scan Smarter. Stay Safer.
            </h2>
            
            <p className="text-slate-400 text-base md:text-lg mt-6 leading-relaxed max-w-2xl">
              Protect yourself from malicious QR codes, phishing websites, fake payment portals, and unsafe links before opening them. Backed by real-time threat intelligence and artificial intelligence analysis.
            </p>
            
            <div className="flex flex-wrap items-center gap-4 mt-10">
              <Link to="/scanner">
                <Button variant="primary" size="lg" icon={QrCode}>
                  Start Scanning
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg" icon={ArrowRight} iconPosition="right">
                  Learn More
                </Button>
              </a>
            </div>
          </div>

          {/* Hero Right Visual Element */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 lg:w-96 lg:h-96 flex items-center justify-center">
              {/* Spinning Scanner Rings */}
              <div className="absolute inset-0 rounded-full border border-primary/10 animate-spin [animation-duration:15s]" />
              <div className="absolute inset-4 rounded-full border border-dashed border-accent/20 animate-spin [animation-duration:8s] [animation-direction:reverse]" />
              <div className="absolute inset-8 rounded-full border border-primary/30 scanner-glow" />
              
              {/* Glassmorphic Cyber Shield Container */}
              <div className="relative w-48 h-48 rounded-3xl glass-panel border border-slate-700/50 flex flex-col items-center justify-center p-6 shadow-2xl">
                <Shield className="w-20 h-20 text-accent mb-2 filter drop-shadow-[0_0_15px_rgba(56,189,248,0.3)] animate-pulse" />
                <span className="text-xs font-mono font-bold tracking-widest text-slate-300">
                  SHIELD ACTIVE
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6 md:px-12 max-w-7xl mx-auto w-full border-t border-slate-900">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Comprehensive Threat Mitigation
          </h2>
          <p className="text-slate-400 text-sm mt-3 leading-relaxed">
            SafeQR integrates multiple security checking layers designed to safeguard your browsing context immediately upon scan execution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
            />
          ))}
        </div>
      </section>

      {/* Simple Professional Responsive Footer */}
      <Footer />
    </div>
  );
};

export default Home;
