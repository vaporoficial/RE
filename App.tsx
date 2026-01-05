
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TimerState, AlarmState, ViewMode, SavedTimer } from './types';
import FloatingBubble from './components/FloatingBubble';
import TimerView from './components/TimerView';
import AlarmView from './components/AlarmView';
import SettingsView from './components/SettingsView';
import { generateTTS, decodeBase64, decodeAudioData } from './services/geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.FULL);
  const [activeTab, setActiveTab] = useState<'timer' | 'alarm' | 'settings'>('timer');
  const [timers, setTimers] = useState<TimerState[]>([]);
  const [alarms, setAlarms] = useState<AlarmState[]>([]);
  const [savedTimers, setSavedTimers] = useState<SavedTimer[]>([]);
  const [voiceName, setVoiceName] = useState('Zephyr');
  const [customPhrase, setCustomPhrase] = useState('O tempo acabou!');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const wakeLockRef = useRef<any>(null);

  // Solicitar permissão de notificação na montagem
  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  // Lógica de Wake Lock (Mantém o app vivo enquanto houver timers ativos)
  const requestWakeLock = async () => {
    if ('wakeLock' in navigator) {
      try {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
      } catch (err) {
        console.error(`${err.name}, ${err.message}`);
      }
    }
  };

  const releaseWakeLock = () => {
    if (wakeLockRef.current) {
      wakeLockRef.current.release();
      wakeLockRef.current = null;
    }
  };

  useEffect(() => {
    const hasActive = timers.some(t => t.isActive) || alarms.some(a => a.isActive);
    if (hasActive) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }
  }, [timers, alarms]);

  // Persistência e Recuperação
  useEffect(() => {
    const savedTimersData = localStorage.getItem('timers');
    const savedAlarmsData = localStorage.getItem('alarms');
    const savedFavoritesData = localStorage.getItem('saved_timers');
    const savedVoice = localStorage.getItem('voice');
    const savedPhrase = localStorage.getItem('phrase');

    if (savedTimersData) setTimers(JSON.parse(savedTimersData));
    if (savedAlarmsData) setAlarms(JSON.parse(savedAlarmsData));
    if (savedFavoritesData) setSavedTimers(JSON.parse(savedFavoritesData));
    if (savedVoice) setVoiceName(savedVoice);
    if (savedPhrase) setCustomPhrase(savedPhrase);
  }, []);

  useEffect(() => {
    localStorage.setItem('timers', JSON.stringify(timers));
    localStorage.setItem('alarms', JSON.stringify(alarms));
    localStorage.setItem('saved_timers', JSON.stringify(savedTimers));
    localStorage.setItem('voice', voiceName);
    localStorage.setItem('phrase', customPhrase);
  }, [timers, alarms, savedTimers, voiceName, customPhrase]);

  const showNotification = (title: string, body: string) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body, icon: 'https://cdn-icons-png.flaticon.com/512/1157/1157000.png' });
    }
  };

  const playAlert = async (text: string) => {
    // Garantir notificação visual junto com o áudio
    showNotification("Alerta Temporizador IA", text);

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') await ctx.resume();
      
      const base64 = await generateTTS(text, voiceName);
      const bytes = decodeBase64(base64);
      const buffer = await decodeAudioData(bytes, ctx);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
    } catch (error) {
      console.error("Audio error", error);
      const ctx = audioContextRef.current || new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      osc.start();
      osc.stop(ctx.currentTime + 1);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers(prev => prev.map(t => {
        if (!t.isActive) return t;
        const remaining = t.remainingSeconds - 1;
        if (remaining <= 0) {
          playAlert(t.customAlertText || t.label || customPhrase);
          
          if (t.isLooping) {
            return { ...t, remainingSeconds: t.totalSeconds };
          } else {
            return { ...t, remainingSeconds: 0, isActive: false };
          }
        }
        return { ...t, remainingSeconds: remaining };
      }));

      const now = new Date();
      const currentTimeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const isSecondsZero = now.getSeconds() === 0;

      if (isSecondsZero) {
        setAlarms(prev => prev.map(a => {
          if (a.isActive && a.time === currentTimeStr) {
            playAlert(a.customAlertText || a.label || customPhrase);
          }
          return a;
        }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [voiceName, customPhrase]);

  const addTimer = (seconds: number, label: string, customAlert?: string, isLooping: boolean = false) => {
    const newTimer: TimerState = {
      id: Math.random().toString(36).substr(2, 9),
      totalSeconds: seconds,
      remainingSeconds: seconds,
      isActive: true,
      label,
      customAlertText: customAlert,
      isLooping
    };
    setTimers(prev => [...prev, newTimer]);
    showNotification("Timer Ativado", `Tempo: ${Math.floor(seconds/60)} minutos.`);
  };

  const saveTimerTemplate = (minutes: number, label: string, customAlert: string, isLooping: boolean) => {
    const newSaved: SavedTimer = {
      id: Math.random().toString(36).substr(2, 9),
      minutes,
      label,
      customAlertText: customAlert,
      isLooping
    };
    setSavedTimers(prev => [...prev, newSaved]);
  };

  const deleteSavedTimer = (id: string) => {
    setSavedTimers(prev => prev.filter(s => s.id !== id));
  };

  const toggleTimerLoop = (id: string) => {
    setTimers(prev => prev.map(t => t.id === id ? { ...t, isLooping: !t.isLooping } : t));
  };

  const addAlarm = (time: string, label: string, customAlert?: string) => {
    const newAlarm: AlarmState = {
      id: Math.random().toString(36).substr(2, 9),
      time,
      label,
      customAlertText: customAlert,
      isActive: true,
      days: [0, 1, 2, 3, 4, 5, 6]
    };
    setAlarms(prev => [...prev, newAlarm]);
    showNotification("Alarme Agendado", `Para às ${time}`);
  };

  const toggleTimer = (id: string) => {
    setTimers(prev => prev.map(t => t.id === id ? { ...t, isActive: !t.isActive, remainingSeconds: t.remainingSeconds <= 0 ? t.totalSeconds : t.remainingSeconds } : t));
  };

  const deleteTimer = (id: string) => {
    setTimers(prev => prev.filter(t => t.id !== id));
  };

  const toggleAlarm = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  };

  const deleteAlarm = (id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  };

  const hasRunningTimer = timers.some(t => t.isActive);
  const firstRunningTimer = timers.find(t => t.isActive);

  return (
    <div className="relative h-full w-full bg-slate-50 overflow-hidden flex flex-col">
      {/* Background Simulating App Behind Overlay */}
      <div className={`absolute inset-0 z-0 transition-opacity duration-300 ${view === ViewMode.FULL ? 'opacity-10' : 'opacity-100'}`}>
        <div className="p-8 text-slate-300 pointer-events-none">
          <h1 className="text-4xl font-bold mb-4">Seu Smartphone</h1>
          <div className="grid grid-cols-4 gap-4">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="aspect-square bg-slate-200 rounded-2xl flex items-center justify-center">
                <div className="w-8 h-8 bg-slate-300 rounded-lg"></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <FloatingBubble 
        onClick={() => setView(v => v === ViewMode.FULL ? ViewMode.BUBBLE : ViewMode.FULL)} 
        isActive={hasRunningTimer}
        timerLabel={firstRunningTimer ? `${Math.floor(firstRunningTimer.remainingSeconds/60)}m` : undefined}
      />

      {view === ViewMode.FULL && (
        <div className="absolute inset-0 z-50 flex flex-col bg-white shadow-2xl md:max-w-md md:mx-auto md:relative md:h-full overflow-hidden animate-in fade-in zoom-in duration-300">
          <div className="bg-indigo-600 p-6 text-white shrink-0 shadow-lg relative overflow-hidden">
            {/* Status Indicator */}
            <div className="absolute top-0 right-0 p-2">
               <div className="flex items-center gap-1.5 bg-indigo-700/50 px-2 py-1 rounded-full border border-indigo-400/30">
                  <div className={`w-2 h-2 rounded-full ${hasRunningTimer ? 'bg-green-400 animate-pulse' : 'bg-slate-400'}`}></div>
                  <span className="text-[10px] font-bold uppercase tracking-tighter">Sistema Armado</span>
               </div>
            </div>
            
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold">Temporizador IA</h1>
                <p className="text-indigo-200 text-sm">Proteção contra falhas ativada</p>
              </div>
              <button 
                onClick={() => setView(ViewMode.BUBBLE)}
                className="p-2 hover:bg-indigo-500 rounded-full transition-colors mt-4"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pb-24 scroll-smooth">
            {activeTab === 'timer' && (
              <TimerView 
                activeTimers={timers} 
                savedTimers={savedTimers}
                onAddTimer={addTimer} 
                onToggleTimer={toggleTimer} 
                onDeleteTimer={deleteTimer} 
                onToggleLoop={toggleTimerLoop}
                onSaveTimer={saveTimerTemplate}
                onDeleteSavedTimer={deleteSavedTimer}
              />
            )}
            {activeTab === 'alarm' && (
              <AlarmView 
                alarms={alarms} 
                onAddAlarm={addAlarm} 
                onToggleAlarm={toggleAlarm} 
                onDeleteAlarm={deleteAlarm} 
              />
            )}
            {activeTab === 'settings' && (
              <SettingsView 
                currentVoice={voiceName} 
                onVoiceChange={setVoiceName} 
                customAudioLabel={customPhrase}
                onAudioLabelChange={setCustomPhrase}
              />
            )}
          </div>

          <div className="absolute bottom-0 inset-x-0 h-20 bg-white border-t flex items-center justify-around px-6 z-[60]">
            <button 
              onClick={() => setActiveTab('timer')}
              className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'timer' ? 'text-indigo-600 font-bold scale-110' : 'text-gray-400'}`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span className="text-[10px]">Timer</span>
            </button>
            <button 
              onClick={() => setActiveTab('alarm')}
              className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'alarm' ? 'text-indigo-600 font-bold scale-110' : 'text-gray-400'}`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span className="text-[10px]">Alarme</span>
            </button>
            <button 
              onClick={() => setActiveTab('settings')}
              className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'settings' ? 'text-indigo-600 font-bold scale-110' : 'text-gray-400'}`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              <span className="text-[10px]">Ajustes</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
