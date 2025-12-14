import React, { useRef, useEffect, useState } from 'react';
import { Particle, TreeTheme } from '../types';

interface TreeCanvasProps {
  theme: TreeTheme;
}

const TreeCanvas: React.FC<TreeCanvasProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Physics & Visual constants
  const PARTICLE_COUNT = 2500;
  const STAR_PARTICLE_COUNT = 150;
  const TREE_HEIGHT = 500;
  const TREE_WIDTH_BASE = 250;
  const ROTATION_SPEED = 0.003;
  
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: Particle[] = [];
    let animationFrameId: number;
    let rotation = 0;
    
    // Set canvas size to match container
    const resizeCanvas = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Helper to get random color from theme
    const getRandomColor = () => {
      return theme.colors[Math.floor(Math.random() * theme.colors.length)];
    };

    // Initialize Particles
    const initParticles = () => {
      particles = [];

      // 1. Create Tree Body Particles
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        // Height normalized 0 (top) to 1 (bottom)
        const h = Math.random(); 
        
        // Radius depends on height (cone shape) + some spiral noise for "branches"
        // The power of h affects density distribution (more particles at bottom)
        const baseRadius = TREE_WIDTH_BASE * h;
        
        // Spiral angle
        const angle = Math.random() * Math.PI * 2;
        
        // Add "branching" effect: modify radius based on angle and height layers
        const branchOffset = Math.cos(h * 20 + angle * 5) * (20 * (1 - h));
        const finalRadius = Math.max(0, baseRadius + branchOffset);

        const x = Math.cos(angle) * finalRadius;
        const z = Math.sin(angle) * finalRadius;
        const y = h * TREE_HEIGHT - (TREE_HEIGHT / 2) + 50; // Center vertically

        particles.push({
          x, y, z,
          baseX: x, baseY: y, baseZ: z,
          size: Math.random() * 2 + 0.5,
          color: getRandomColor(),
          speed: Math.random() * 0.02 + 0.005,
          opacity: Math.random(),
          blinkSpeed: Math.random() * 0.03 + 0.01,
          isStar: false
        });
      }

      // 2. Create Star Particles (Top Cluster)
      for (let i = 0; i < STAR_PARTICLE_COUNT; i++) {
        const radius = Math.random() * 15; // Small sphere at top
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;

        const x = radius * Math.sin(phi) * Math.cos(theta);
        const z = radius * Math.sin(phi) * Math.sin(theta);
        const y = radius * Math.cos(phi) - (TREE_HEIGHT / 2) + 40; // Position at tip

        particles.push({
          x, y, z,
          baseX: x, baseY: y, baseZ: z,
          size: Math.random() * 3 + 1,
          color: theme.starColor,
          speed: Math.random() * 0.05,
          opacity: Math.random(),
          blinkSpeed: Math.random() * 0.05 + 0.02,
          isStar: true
        });
      }
    };

    initParticles();

    // Animation Loop
    const render = () => {
      // Fade out effect for trails (optional, but clean clear looks better for this sharp particle style)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Center of screen
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      // Rotate entire tree
      rotation += ROTATION_SPEED;
      const cosRot = Math.cos(rotation);
      const sinRot = Math.sin(rotation);

      // Sort particles by Z depth for correct occlusion (painter's algorithm)
      // We calculate projected Z first to sort
      const projectedParticles = particles.map(p => {
        // Rotate around Y axis
        const rotX = p.baseX * cosRot - p.baseZ * sinRot;
        const rotZ = p.baseX * sinRot + p.baseZ * cosRot;
        
        // 3D Projection
        const fov = 300;
        const scale = fov / (fov + rotZ + 400); // +400 moves tree back into scene
        
        return {
          ...p,
          px: cx + rotX * scale,
          py: cy + p.baseY * scale,
          scale: scale,
          depth: rotZ
        };
      });

      projectedParticles.sort((a, b) => b.depth - a.depth);

      // Draw
      ctx.globalCompositeOperation = 'lighter'; // Additive blending for glow
      
      for (const p of projectedParticles) {
        // Update blink
        p.opacity += p.blinkSpeed;
        if (p.opacity > 1 || p.opacity < 0.2) p.blinkSpeed *= -1;
        const currentOpacity = Math.max(0, Math.min(1, p.opacity));

        ctx.beginPath();
        const drawSize = p.size * p.scale;
        ctx.arc(p.px, p.py, drawSize, 0, Math.PI * 2);
        
        // Parse hex to rgba for opacity control
        // Simple hex parser assuming 6 chars
        const hex = p.color.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${currentOpacity})`;
        
        // Optional: Extra glow for star particles
        if (p.isStar) {
           ctx.shadowBlur = 10;
           ctx.shadowColor = p.color;
        } else {
           ctx.shadowBlur = 0;
        }
        
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]); // Re-init when theme changes

  return (
    <div ref={containerRef} className="absolute inset-0 z-0 bg-black overflow-hidden pointer-events-none">
      <canvas ref={canvasRef} className="block" />
    </div>
  );
};

export default TreeCanvas;