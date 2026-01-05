
import React, { useState } from 'react';
import { AlarmState } from '../types';

interface AlarmViewProps {
  alarms: AlarmState[];
  onAddAlarm: (time: string, label: string, customAlert?: string) => void;
  onToggleAlarm: (id: string) => void;
  onDeleteAlarm: (id: string) => void;
}

const AlarmView: React.FC<AlarmViewProps> = ({ alarms, onAddAlarm, onToggleAlarm, onDeleteAlarm }) => {
  const [newTime, setNewTime] = useState('08:00');
  const [newLabel, setNewLabel] = useState('');
  const [customAlert, setCustomAlert] = useState('');

  const handleAdd = () => {
    onAddAlarm(newTime, newLabel || 'Alarme', customAlert);
    setNewLabel('');
    setCustomAlert('');
  };

  return (
    <div className="p-4 space-y-6">
      <div className="bg-gray-50 p-4 rounded-2xl space-y-4">
        <h3 className="text-sm font-semibold text-indigo-600 uppercase">Novo Alarme com Voz IA</h3>
        <div className="flex flex-col gap-3">
          <input 
            type="time" 
            value={newTime} 
            onChange={e => setNewTime(e.target.value)}
            className="text-4xl font-bold bg-transparent focus:outline-none text-center text-gray-800"
          />
          <div className="space-y-2">
            <input 
              type="text" 
              placeholder="Etiqueta (Ex: Acordar)" 
              value={newLabel}
              onChange={e => setNewLabel(e.target.value)}
              className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm"
            />
            <input 
              type="text" 
              placeholder="O que a IA deve dizer? (Toque transcrito)" 
              value={customAlert}
              onChange={e => setCustomAlert(e.target.value)}
              className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
            />
            <p className="text-[10px] text-gray-400 px-1 italic">Ex: "Fazer a barba às 10 da manhã"</p>
          </div>
          <button 
            onClick={handleAdd}
            className="bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
          >
            Configurar Alarme
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {alarms.length === 0 ? (
          <p className="text-gray-400 text-center py-4">Nenhum alarme configurado</p>
        ) : (
          alarms.map(alarm => (
            <div key={alarm.id} className="bg-white border p-4 rounded-2xl flex items-center justify-between shadow-sm">
              <div className={`max-w-[70%] ${alarm.isActive ? 'opacity-100' : 'opacity-40'}`}>
                <div className="text-3xl font-bold text-gray-800">{alarm.time}</div>
                <div className="text-xs text-indigo-500 font-medium truncate">
                  {alarm.customAlertText || alarm.label}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => onToggleAlarm(alarm.id)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${alarm.isActive ? 'bg-indigo-600' : 'bg-gray-300'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${alarm.isActive ? 'right-1' : 'left-1'}`} />
                </button>
                <button 
                  onClick={() => onDeleteAlarm(alarm.id)}
                  className="p-2 text-red-500"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlarmView;
