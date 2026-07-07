import React from 'react';

const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  className = '',
  icon: Icon = null,
  iconPosition = 'left',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-secondary-dark disabled:opacity-50 disabled:cursor-not-allowed active:scale-95';
  
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-hover shadow-glow focus:ring-primary',
    secondary: 'bg-secondary-light text-slate-100 hover:bg-slate-700 border border-slate-700/50 focus:ring-slate-500',
    accent: 'bg-accent text-secondary-dark font-bold hover:bg-accent-hover shadow-accentGlow focus:ring-accent',
    outline: 'bg-transparent text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 focus:ring-slate-500',
    danger: 'bg-danger text-white hover:bg-red-600 focus:ring-danger',
    success: 'bg-success text-white hover:bg-emerald-600 focus:ring-success',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {Icon && iconPosition === 'left' && (
        <Icon className={`w-4 h-4 mr-2 ${size === 'lg' ? 'w-5 h-5 mr-3' : ''}`} />
      )}
      <span>{children}</span>
      {Icon && iconPosition === 'right' && (
        <Icon className={`w-4 h-4 ml-2 ${size === 'lg' ? 'w-5 h-5 ml-3' : ''}`} />
      )}
    </button>
  );
};

export default Button;
