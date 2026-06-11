import React from 'react';

const GlassCard = ({ children, className = '', onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-white/30 dark:border-white/5 shadow-xl rounded-2xl p-6 transition-all duration-300 ${onClick ? 'cursor-pointer hover:shadow-2xl hover:scale-[1.01]' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

export default GlassCard;
