
import React, { useState } from 'react';
import { validateSteps } from '../services/geminiService';

interface StepValidatorProps {
  context: string;
}

const StepValidator: React.FC<StepValidatorProps> = ({ context }) => {
  const [steps, setSteps] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{isCorrect: boolean, feedback: string} | null>(null);

  const handleValidate = async () => {
    if (!steps.trim()) return;
    setLoading(true);
    try {
      const res = await validateSteps(steps, context);
      setResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass p-6 rounded-2xl mt-8">
      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Validate Your Steps</h3>
      <textarea 
        value={steps}
        onChange={(e) => setSteps(e.target.value)}
        placeholder="Enter your steps here (e.g. 1. Divide by 2, 2. Add x...)"
        className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-4 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
      />
      <button 
        onClick={handleValidate}
        disabled={loading || !steps.trim()}
        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
      >
        {loading ? 'Checking...' : 'Validate My Solution'}
      </button>

      {result && (
        <div className={`mt-6 p-4 rounded-xl border animate-in slide-in-from-top-2 duration-500 ${result.isCorrect ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
          <div className="flex items-center space-x-2 mb-2">
            {result.isCorrect ? (
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            ) : (
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            )}
            <span className={`font-bold ${result.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
              {result.isCorrect ? 'Looking good!' : 'Check your work'}
            </span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{result.feedback}</p>
        </div>
      )}
    </div>
  );
};

export default StepValidator;
