import React, { useState, useEffect } from 'react';
import { AppState, ExplanationMode, DifficultyLevel, User, HistoryItem, ChatMessage, BoundingBox, Category } from './types';
import { analyzeScreenshot, askFollowUp } from './services/geminiService';
import FileUpload from './components/FileUpload';
import ExplanationDisplay from './components/ExplanationDisplay';
import SkeletonLoader from './components/SkeletonLoader';
import AuthOverlay from './components/AuthOverlay';
import ChatInterface from './components/ChatInterface';
import ImageAnnotator from './components/ImageAnnotator';
import StepValidator from './components/StepValidator';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    user: null,
    image: null,
    analyzing: false,
    result: null,
    error: null,
    mode: ExplanationMode.SIMPLE,
    difficulty: DifficultyLevel.INTERMEDIATE,
    language: 'English',
    history: [],
    chatHistory: [],
    chatting: false,
    selection: null
  });

  const [showAuth, setShowAuth] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('clearshot_user');
    const savedHistory = localStorage.getItem('clearshot_history');
    if (savedUser) setState(s => ({ ...s, user: JSON.parse(savedUser) }));
    if (savedHistory) setState(s => ({ ...s, history: JSON.parse(savedHistory) }));
  }, []);

  useEffect(() => {
    if (state.history.length > 0) {
      localStorage.setItem('clearshot_history', JSON.stringify(state.history));
    }
  }, [state.history]);

  const handleLogin = (user: User) => {
    setState(s => ({ ...s, user }));
    localStorage.setItem('clearshot_user', JSON.stringify(user));
    setShowAuth(false);
  };

  const handleLogout = () => {
    setState(s => ({ ...s, user: null }));
    localStorage.removeItem('clearshot_user');
  };

  const handleImageSelected = async (base64: string, specificSelection?: BoundingBox) => {
    setState(prev => ({ 
      ...prev, 
      image: base64, 
      analyzing: true, 
      error: null, 
      result: null,
      selection: specificSelection || null,
      chatHistory: [],
      chatting: false 
    }));
    
    try {
      const result = await analyzeScreenshot(base64, state.mode, state.difficulty, state.language, specificSelection);
      
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        image: base64,
        result,
        timestamp: Date.now(),
        chatHistory: []
      };

      setState(prev => ({ 
        ...prev, 
        result, 
        analyzing: false,
        history: [newItem, ...prev.history].slice(0, 20)
      }));
    } catch (err) {
      setState(prev => ({ ...prev, error: "Analysis failed. Try another screenshot.", analyzing: false }));
    }
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = { role: 'user', text, timestamp: Date.now() };
    setState(s => ({ ...s, chatHistory: [...s.chatHistory, userMsg], chatting: true }));

    try {
      const response = await askFollowUp(text);
      const modelMsg: ChatMessage = { role: 'model', text: response, timestamp: Date.now() };
      setState(s => ({ ...s, chatHistory: [...s.chatHistory, modelMsg], chatting: false }));
    } catch (err) {
      setState(s => ({ ...s, chatting: false, error: "Chat disconnected." }));
    }
  };

  const reset = () => {
    setState(prev => ({
      ...prev,
      image: null,
      analyzing: false,
      result: null,
      error: null,
      chatHistory: [],
      chatting: false,
      selection: null
    }));
  };

  return (
    <div className="min-h-screen pb-20 relative overflow-x-hidden">
      {showAuth && <AuthOverlay onLogin={handleLogin} onClose={() => setShowAuth(false)} />}

      {/* Sidebar History */}
      <div className={`fixed inset-y-0 right-0 z-[60] w-80 glass border-l border-slate-700/50 shadow-2xl transition-transform duration-500 transform ${showHistory ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
            <h3 className="font-bold text-white uppercase tracking-widest text-sm">History</h3>
            <button onClick={() => setShowHistory(false)} className="text-slate-500 hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {state.history.map((item) => (
              <div 
                key={item.id} 
                onClick={() => {
                  setState(s => ({ ...s, image: item.image, result: item.result, chatHistory: item.chatHistory }));
                  setShowHistory(false);
                }}
                className="group relative cursor-pointer bg-slate-800/40 border border-slate-700/50 rounded-xl overflow-hidden hover:border-blue-500/50 transition-all"
              >
                <img src={item.image} className="w-full h-16 object-cover opacity-40 group-hover:opacity-60 transition-opacity" alt="History" />
                <div className="p-3">
                  <p className="text-[10px] text-blue-400 font-bold uppercase">{item.result.category}</p>
                  <p className="text-xs text-white font-medium line-clamp-1">{item.result.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <nav className="sticky top-0 z-50 glass border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={reset}>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">ClearShot AI</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden lg:flex bg-slate-900/50 p-1 rounded-xl border border-slate-700/50">
              {Object.values(DifficultyLevel).map(d => (
                <button 
                  key={d}
                  onClick={() => setState(s => ({ ...s, difficulty: d as DifficultyLevel }))}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${state.difficulty === d ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {d}
                </button>
              ))}
            </div>
            <button onClick={() => setShowHistory(true)} className="p-2 text-slate-400 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </button>
            {state.user ? (
              <img src={state.user.photo} onClick={handleLogout} className="w-8 h-8 rounded-full border border-blue-500/50 cursor-pointer" alt="Profile" />
            ) : (
              <button onClick={() => setShowAuth(true)} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all">Sign In</button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-12">
        {!state.image && (
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-6">
            <h2 className="text-5xl font-black text-white leading-tight">Instant Clarity for Any <span className="text-blue-500">Screenshot.</span></h2>
            <p className="text-lg text-slate-400">Explain tech errors, solve equations, and decode complex UI forms with visual AI.</p>
            <FileUpload onImageSelected={handleImageSelected} disabled={state.analyzing} />
          </div>
        )}

        {state.image && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            <div className="xl:col-span-8 space-y-8">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase text-slate-500 tracking-widest">Screenshot Workspace</h3>
                  <div className="flex items-center space-x-4">
                    <button onClick={reset} className="text-[10px] font-bold text-slate-400 hover:text-white flex items-center">
                       <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                       Start Over
                    </button>
                    {state.selection && (
                       <button onClick={() => handleImageSelected(state.image!)} className="text-[10px] font-bold text-yellow-400 hover:text-yellow-300">
                         Clear Focused Region
                       </button>
                    )}
                  </div>
                </div>
                <ImageAnnotator 
                  src={state.image} 
                  importantAreas={state.result?.importantAreas}
                  onSelectionComplete={(box) => handleImageSelected(state.image!, box)}
                  selection={state.selection}
                />
                {!state.selection && (
                  <p className="text-[10px] text-slate-500 italic text-center">Drag over a region to "Explain This Part" specifically.</p>
                )}
              </div>

              {state.analyzing ? <SkeletonLoader /> : state.result ? (
                <>
                  <ExplanationDisplay result={state.result} image={state.image} />
                  {/* Fixed logical precedence for StepValidator conditional check and added Category import to solve ReferenceError */}
                  {(state.result.category === Category.MATH || state.result.category === Category.ALGEBRA) && (
                    <StepValidator context={state.result.summary} />
                  )}
                </>
              ) : null}
            </div>
            
            <div className="xl:col-span-4 sticky top-24 space-y-6">
              {state.result && (
                <>
                  <ChatInterface history={state.chatHistory} onSendMessage={handleSendMessage} isLoading={state.chatting} />
                  <div className="glass p-5 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Category</p>
                      <p className="text-sm font-bold text-white">{state.result.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Confidence</p>
                      <span className={`text-xs font-black uppercase ${state.result.confidence === 'High' ? 'text-green-500' : 'text-yellow-500'}`}>{state.result.confidence}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;