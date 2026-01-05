
import React, { useState } from 'react';
import { TimerState, SavedTimer } from '../types';

interface TimerViewProps {
  onAddTimer: (seconds: number, label: string, customAlert?: string, isLooping?: boolean) => void;
  activeTimers: TimerState[];
  savedTimers: SavedTimer[];
  onToggleTimer: (id: string) => void;
  onDeleteTimer: (id: string) => void;
  onToggleLoop: (id: string) => void;
  onSaveTimer: (minutes: number, label: string, customAlert: string, isLooping: boolean) => void;
  onDeleteSavedTimer: (id: string) => void;
}

const TimerView: React.FC<TimerViewProps> = ({ 
  onAddTimer, 
  activeTimers, 
  savedTimers,
  onToggleTimer, 
  onDeleteTimer,
  onToggleLoop,
  onSaveTimer,
  onDeleteSavedTimer
}) => {
  const [customValue, setCustomValue] = useState<string>('');
  const [alertPhrase, setAlertPhrase] = useState<string>('');
  const [isLooping, setIsLooping] = useState(false);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handlePreset = (min: number) => {
    onAddTimer(min * 60, `${min} min`, alertPhrase || `Tempo de ${min} minutos esgotado`, isLooping);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customValue);
    if (!isNaN(val) && val > 0) {
      onAddTimer(val * 60, `Timer ${val}m`, alertPhrase || `Seu timer de ${val} minutos terminou`, isLooping);
      setCustomValue('');
    }
  };

  const handleSave = () => {
    const val = parseInt(customValue);
    if (!isNaN(val) && val > 0) {
      onSaveTimer(val, `Timer ${val}m`, alertPhrase || `Seu timer de ${val} minutos terminou`, isLooping);
      alert("Timer salvo nos favoritos!");
    } else {
      alert("Insira os minutos para salvar.");
    }
  };

  return (
    <div className="p-4 space-y-6 pb-32">
      {/* Input de Mensagem */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-indigo-500 uppercase">1. Mensagem da IA</label>
        <input
          type="text"
          placeholder="Ex: Próxima série na academia!"
          value={alertPhrase}
          onChange={(e) => setAlertPhrase(e.target.value)}
          className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm shadow-sm"
        />
      </div>

      {/* Auto-Reset Toggle */}
      <div className="flex items-center justify-between bg-indigo-50 p-3 rounded-xl border border-indigo-100">
        <div className="flex items-center gap-2">
          <svg className={`w-5 h-5 ${isLooping ? 'text-indigo-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          <span className="text-sm font-semibold text-indigo-700">Auto-Reset (Modo Academia)</span>
        </div>
        <button 
          onClick={() => setIsLooping(!isLooping)}
          className={`w-12 h-6 rounded-full transition-colors relative ${isLooping ? 'bg-indigo-600' : 'bg-gray-300'}`}
        >
          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isLooping ? 'right-1' : 'left-1'}`} />
        </button>
      </div>

      {/* Custom and Save */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-gray-400 uppercase">2. Iniciar ou Salvar</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Minutos"
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            className="flex-1 px-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500"
          />
          <button onClick={handleCustomSubmit} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium shadow-md hover:bg-indigo-700">
            Start
          </button>
          <button onClick={handleSave} className="bg-amber-500 text-white px-4 py-2 rounded-xl font-medium shadow-md hover:bg-amber-600" title="Salvar Timer">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" /></svg>
          </button>
        </div>
      </div>

      {/* Presets Rápidos */}
      <div className="grid grid-cols-3 gap-3">
        {[1, 5, 10].map(min => (
          <button
            key={min}
            onClick={() => handlePreset(min)}
            className="bg-indigo-100 text-indigo-700 py-2 rounded-xl font-bold hover:bg-indigo-200"
          >
            {min}m
          </button>
        ))}
      </div>

      {/* Active Timers */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Temporizadores em Execução</h3>
        {activeTimers.length === 0 ? (
          <p className="text-gray-300 text-center py-2 text-sm italic">Nenhum ativo</p>
        ) : (
          activeTimers.map(timer => (
            <div key={timer.id} className="bg-white border-2 border-slate-100 p-4 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="max-w-[50%]">
                <div className="flex items-center gap-1 mb-1">
                  {timer.isLooping && <svg className="w-3 h-3 text-indigo-500 animate-spin-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>}
                  <div className="text-[10px] text-indigo-500 font-bold truncate uppercase">{timer.customAlertText || timer.label}</div>
                </div>
                <div className="text-3xl font-mono font-bold text-gray-800 tabular-nums">
                  {formatTime(timer.remainingSeconds)}
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => onToggleLoop(timer.id)}
                  className={`p-2 rounded-full border ${timer.isLooping ? 'bg-indigo-100 border-indigo-200 text-indigo-600' : 'bg-gray-50 border-gray-200 text-gray-400'}`}
                  title="Toggle Auto-reset"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                </button>
                <button 
                  onClick={() => onToggleTimer(timer.id)}
                  className={`p-2 rounded-full ${timer.isActive ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'}`}
                >
                  {timer.isActive ? (
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
                  ) : (
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  )}
                </button>
                <button onClick={() => onDeleteTimer(timer.id)} className="p-2 bg-red-50 text-red-500 rounded-full">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Saved Timers (Favorites) */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Favoritos Salvos</h3>
        {savedTimers.length === 0 ? (
          <p className="text-gray-300 text-center py-2 text-sm italic">Nenhum salvo ainda</p>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {savedTimers.map(saved => (
              <div key={saved.id} className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex items-center justify-between">
                <button 
                  onClick={() => onAddTimer(saved.minutes * 60, saved.label, saved.customAlertText, saved.isLooping)}
                  className="flex-1 text-left"
                >
                  <div className="font-bold text-slate-700">{saved.minutes} min</div>
                  <div className="text-[10px] text-indigo-500 truncate">{saved.customAlertText}</div>
                </button>
                <div className="flex items-center gap-2">
                   {saved.isLooping && <span className="text-[9px] bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded uppercase font-bold">Auto</span>}
                   <button onClick={() => onDeleteSavedTimer(saved.id)} className="text-red-300 hover:text-red-500">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TimerView;
