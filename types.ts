
export interface TimerState {
  id: string;
  totalSeconds: number;
  remainingSeconds: number;
  isActive: boolean;
  label: string;
  customAlertText?: string;
  isLooping: boolean; // Para o auto-reset (Academia)
}

export interface SavedTimer {
  id: string;
  minutes: number;
  label: string;
  customAlertText: string;
  isLooping: boolean;
}

export interface AlarmState {
  id: string;
  time: string; // HH:mm
  isActive: boolean;
  label: string;
  customAlertText?: string;
  ttsAudio?: string;
  days: number[]; // 0-6
}

export enum ViewMode {
  FULL = 'FULL',
  BUBBLE = 'BUBBLE'
}

export interface VoiceConfig {
  name: string;
  label: string;
}

export const VOICES: VoiceConfig[] = [
  { name: 'Kore', label: 'Voz 1 (Kore)' },
  { name: 'Puck', label: 'Voz 2 (Puck)' },
  { name: 'Charon', label: 'Voz 3 (Charon)' },
  { name: 'Fenrir', label: 'Voz 4 (Fenrir)' },
  { name: 'Zephyr', label: 'Voz 5 (Zephyr)' },
];
