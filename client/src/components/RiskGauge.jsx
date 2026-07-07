import React, { useState, useEffect } from 'react';

const RiskGauge = ({ score = 0, size = 150 }) => {
  const [animatedScore, setAnimatedScore] = useState(0);
  
  useEffect(() => {
    // Smooth counter animation
    setAnimatedScore(0);
    const duration = 1000;
    const steps = 60;
    const increment = score / steps;
    let currentStep = 0;
    
    const interval = setInterval(() => {
      currentStep++;
      setAnimatedScore(prev => {
        const next = Math.round(increment * currentStep);
        return next >= score ? score : next;
      });
      if (currentStep >= steps) clearInterval(interval);
    }, duration / steps);

    return () => clearInterval(interval);
  }, [score]);

  // SVG parameters
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Resolve color mappings
  const getColor = (s) => {
    if (s < 26) return { text: 'text-success', stroke: 'stroke-success', filter: 'rgba(16, 185, 129, 0.2)' };
    if (s < 61) return { text: 'text-warning', stroke: 'stroke-warning', filter: 'rgba(245, 158, 11, 0.2)' };
    return { text: 'text-danger', stroke: 'stroke-danger', filter: 'rgba(239, 68, 68, 0.3)' };
  };

  const currentTheme = getColor(score);

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      {/* Background Track circle */}
      <svg className="w-full h-full transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#1e293b"
          strokeWidth={strokeWidth}
        />
        
        {/* Animated value circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
          className={`${currentTheme.stroke} transition-all duration-300 ease-out`}
          style={{
            filter: `drop-shadow(0 0 6px ${currentTheme.filter})`
          }}
        />
      </svg>

      {/* Internal Text Indicator */}
      <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
        <span className={`text-4xl font-extrabold tracking-tight ${currentTheme.text}`}>
          {animatedScore}
        </span>
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-0.5">
          RISK INDEX
        </span>
      </div>
    </div>
  );
};

export default RiskGauge;
