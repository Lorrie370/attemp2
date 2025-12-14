import React from 'react';
import { GeminiStatus } from '../types';

interface ControlsProps {
  onGenerate: (prompt: string) => void;
  status: GeminiStatus;
  greeting: string;
  themeName: string;
}

const Controls: React.FC<ControlsProps> = ({ greeting, themeName }) => {
  return (
    <div className="fixed bottom-8 left-0 w-full md:w-auto md:bottom-12 md:left-12 z-10 pointer-events-none transition-all duration-1000">
      
      {/* Greeting Display - Always visible */}
      {greeting && (
         <div className="w-full md:w-[500px] text-center md:text-left px-6 md:px-0">
            <h2 className="text-white/95 font-cinzel text-3xl md:text-4xl font-bold tracking-widest drop-shadow-[0_0_20px_rgba(255,215,0,0.4)] mb-3 animate-fade-in-up">
              {themeName}
            </h2>
            <p className="text-white/80 font-serif italic text-lg md:text-xl leading-relaxed drop-shadow-lg animate-fade-in-up delay-100">
              "{greeting}"
            </p>
         </div>
      )}
    </div>
  );
};

export default Controls;