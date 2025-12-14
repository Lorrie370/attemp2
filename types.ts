export interface TreeTheme {
  name: string;
  colors: string[];
  starColor: string;
  greeting: string;
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  baseX: number; // Original position for resetting
  baseY: number;
  baseZ: number;
  size: number;
  color: string;
  speed: number;
  opacity: number;
  blinkSpeed: number;
  isStar: boolean;
}

export enum GeminiStatus {
  IDLE,
  LOADING,
  SUCCESS,
  ERROR
}