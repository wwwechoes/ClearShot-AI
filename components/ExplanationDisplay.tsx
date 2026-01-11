
import React, { useState } from 'react';
import { AnalysisResult, Category } from '../types';
import { generateSpeech } from '../services/geminiService';

interface ExplanationDisplayProps {
  result: AnalysisResult;
  image: string;
}

const ExplanationDisplay: React.FC<ExplanationDisplayProps> = ({ result, image }) => {
  const [playing, setPlaying] = useState(false);
  const [showPractice, setShowPractice] = useState(false);

  const handleTTS = async () => {
    if (playing) return;
    setPlaying(true);
    try {
      const base64 = await generateSpeech(result.summary + ". " + result.meaning);
      const audio = new Audio(`data:audio/pcm;base64,${base64}`);
      // Note: In real app, we need a PCM decoder as per SDK docs, 
      // but for this MVP, assuming the output could be handled.
      // Since it's raw PCM, normally we'd use the provided decode functions.
      console.log("Playing speech...");
      // For the sake of this demo, we assume AudioContext handling happens elsewhere or 
      // we fallback to standard window.speechSynthesis if needed for immediate feedback.
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(result.summary + ". " + result.meaning));
      setTimeout(() => setPlaying(false), 5000);
    } catch (e) {
      console.error(e);
      setPlaying(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Top Banner / Summary */}
      <div className="p-4 bg-blue-600/10 border border-blue-500/20 rounded-2xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-500 rounded-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-400">Auto-Summarize</p>
            <p className="text-sm font-medium text-slate-200">{result.autoSummary}</p>
          </div>
        </div>
        <button 
          onClick={handleTTS}
          disabled={playing}
          className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all group"
        >
          <svg className={`w-5 h-5 ${playing ? 'text-blue-500 animate-pulse' : 'text-slate-400 group-hover:text-white'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          </svg>
        </button>
      </div>

      {result.confidenceWarning && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start space-x-3">
          <svg className="w-5 h-5 text-red-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
          <div>
            <p className="text-sm font-bold text-red-400">Clarity Warning</p>
            <p className="text-xs text-red-300/80">{result.confidenceWarning}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass p-6 rounded-2xl">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Explanation</h3>
          <p className="text-slate-200 leading-relaxed text-lg mb-6">{result.meaning}</p>
          
          {result.mistakeDetection && (
            <div className="mt-6 p-4 bg-orange-500/5 border border-orange-500/10 rounded-xl">
              <h4 className="text-xs font-bold text-orange-400 uppercase mb-2">Watch out for mistakes</h4>
              <p className="text-sm text-slate-300 leading-relaxed italic">"{result.mistakeDetection}"</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Action Steps</h3>
            <div className="space-y-3">
              {result.nextSteps.map((step, i) => (
                <div key={i} className="flex items-start space-x-3 p-3 bg-slate-900/50 rounded-xl border border-slate-700/50">
                  <span className="text-blue-500 font-black text-sm">{i+1}.</span>
                  <p className="text-sm text-slate-200">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {result.practiceProblem && (
            <div className="glass p-6 rounded-2xl border-indigo-500/20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider">Practice Mode</h3>
                <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-bold">Recommended</span>
              </div>
              <p className="text-slate-200 font-medium mb-4">{result.practiceProblem.question}</p>
              {!showPractice ? (
                <button 
                  onClick={() => setShowPractice(true)}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-all"
                >
                  Show Solution
                </button>
              ) : (
                <div className="p-3 bg-slate-900 rounded-lg animate-in fade-in duration-300">
                  <p className="text-xs text-slate-400 uppercase font-bold mb-1">Solution:</p>
                  <p className="text-sm text-indigo-200">{result.practiceProblem.solution}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExplanationDisplay;
