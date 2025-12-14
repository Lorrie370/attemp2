import React, { useState } from 'react';
import TreeCanvas from './components/TreeCanvas';
import Controls from './components/Controls';
import { generateTreeTheme } from './services/geminiService';
import { TreeTheme, GeminiStatus } from './types';

// Default Golden Theme
const INITIAL_THEME: TreeTheme = {
  name: "Golden Splendor",
  colors: ["#FDB813", "#FFD700", "#FFF8E1", "#D4AF37", "#C5A000"],
  starColor: "#FFFFFF",
  greeting: "Make a wish upon the starlight."
};

const App: React.FC = () => {
  const [theme, setTheme] = useState<TreeTheme>(INITIAL_THEME);
  const [status, setStatus] = useState<GeminiStatus>(GeminiStatus.IDLE);

  const handleGenerate = async (prompt: string) => {
    setStatus(GeminiStatus.LOADING);
    try {
      const newTheme = await generateTreeTheme(prompt);
      setTheme(newTheme);
      setStatus(GeminiStatus.SUCCESS);
    } catch (error: any) {
      // Check for Quota/Rate Limit errors to log them gently
      const errorMessage = error.message || '';
      const isQuota = errorMessage.includes('quota') || errorMessage.includes('RESOURCE_EXHAUSTED') || error.code === 429;

      if (isQuota) {
        console.warn("Gemini API Quota exhausted or Rate Limit hit. Switching to offline fallback theme.");
      } else {
        console.error("Theme generation failed:", error);
      }

      setStatus(GeminiStatus.ERROR);
      
      // Fallback to a cool winter theme if API fails
      setTheme({
        name: "Winter Solstice (Offline)",
        colors: ["#A5F2F3", "#00FFFF", "#E0FFFF", "#FFFFFF", "#B0E0E6"],
        starColor: "#FFFFFF",
        greeting: "The AI is resting, but the winter stars still shine."
      });
    }
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden selection:bg-yellow-500/30">
      {/* Background Gradient Spotlights */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-yellow-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 w-full h-1/3 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none z-0" />

      {/* The Particle Tree Canvas */}
      <TreeCanvas theme={theme} />

      {/* UI Controls */}
      <Controls 
        onGenerate={handleGenerate} 
        status={status}
        greeting={theme.greeting}
        themeName={theme.name}
      />
      
      {/* Simple Instruction / Credit */}
      <div className="fixed top-6 left-6 text-white/20 text-xs tracking-widest pointer-events-none">
        INTERACTIVE PARTICLE TREE
      </div>
    </div>
  );
};

export default App;