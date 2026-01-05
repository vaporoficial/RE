
import React, { useState } from 'react';
import { VOICES, VoiceConfig } from '../types';
import { generateTTS, decodeBase64, decodeAudioData } from '../services/geminiService';

interface SettingsViewProps {
  currentVoice: string;
  onVoiceChange: (voice: string) => void;
  customAudioLabel: string;
  onAudioLabelChange: (label: string) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ currentVoice, onVoiceChange, customAudioLabel, onAudioLabelChange }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const testVoice = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      const base64 = await generateTTS(customAudioLabel || "O tempo acabou!", currentVoice);
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const bytes = decodeBase64(base64);
      const buffer = await decodeAudioData(bytes, audioCtx);
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);
      source.start();
    } catch (err) {
      alert("Erro ao gerar áudio. Verifique sua chave API.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div className="space-y-3">
        <label className="text-sm font-semibold text-gray-500 uppercase">Voz da IA</label>
        <div className="grid grid-cols-1 gap-2">
          {VOICES.map(v => (
            <button
              key={v.name}
              onClick={() => onVoiceChange(v.name)}
              className={`p-3 rounded-xl border flex items-center justify-between ${currentVoice === v.name ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'bg-white text-gray-700'}`}
            >
              <span>{v.label}</span>
              {currentVoice === v.name && <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-semibold text-gray-500 uppercase">Frase de Alerta (Customizada)</label>
        <input 
          type="text"
          value={customAudioLabel}
          onChange={e => onAudioLabelChange(e.target.value)}
          placeholder="Ex: Hora de beber água!"
          className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500"
        />
        <button 
          onClick={testVoice}
          disabled={isGenerating}
          className="w-full flex items-center justify-center gap-2 bg-indigo-100 text-indigo-700 py-3 rounded-xl font-bold hover:bg-indigo-200 transition-colors disabled:opacity-50"
        >
          {isGenerating ? 'Gerando...' : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
              Testar Voz da IA
            </>
          )}
        </button>
      </div>

      <div className="pt-8 text-center text-xs text-gray-400">
        Desenvolvido com Gemini AI • v1.0.0
      </div>
    </div>
  );
};

export default SettingsView;
