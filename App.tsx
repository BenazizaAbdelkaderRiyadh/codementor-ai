import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  BookOpen, 
  Code, 
  Target, 
  Bell, 
  ChevronRight, 
  Play, 
  Sparkles, 
  Trash2,
  CheckCircle2,
  Clock,
  Menu,
  X,
  Zap,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Lightbulb,
  MousePointer2,
  ListChecks,
  Map,
  Loader2,
  Circle,
  Flag,
  Layers,
  RotateCcw,
  Save,
  Rocket,
  ShieldAlert,
  ArrowRight,
  GraduationCap,
  Plus
} from 'lucide-react';
import { ProgrammingLanguage, Goal, Reminder, AIExplanation, Challenge, ChallengeValidation, RoadmapStep, Flashcard, CodeSnapshot } from './types';
import { explainCode, completeCode, generateChallenge, validateChallenge, generateRoadmap, generateFlashcards } from './geminiService';

const SUGGESTED_MISSIONS = [
  "Recursive Fibonacci",
  "API Fetch with Try/Catch",
  "Array Filter & Map chain",
  "Class Inheritance",
  "SQL Inner Join query",
  "Regex Email Validator"
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'editor' | 'goals' | 'flashcards' | 'reminders'>('editor');
  const [language, setLanguage] = useState<ProgrammingLanguage>(ProgrammingLanguage.JAVASCRIPT);
  const [code, setCode] = useState<string>('function main() {\n  console.log("Welcome to CodeMentor AI");\n}');
  const [explanation, setExplanation] = useState<AIExplanation | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [isGeneratingCards, setIsGeneratingCards] = useState(false);
  const [flashcardTopic, setFlashcardTopic] = useState('');

  const [isChallengeMode, setIsChallengeMode] = useState(false);
  const [challengeTopic, setChallengeTopic] = useState('');
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [isGeneratingChallenge, setIsGeneratingChallenge] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<ChallengeValidation | null>(null);

  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState<string | null>(null);
  const [snapshots, setSnapshots] = useState<CodeSnapshot[]>([]);

  const [activeLesson, setActiveLesson] = useState<{ goalId: string, stepId: string, topic: string } | null>(null);

  const blanksRemaining = useMemo(() => {
    const matches = code.match(/\?\?_MISSING_LOGIC_\?\?/g);
    return matches ? matches.length : 0;
  }, [code]);

  const [goals, setGoals] = useState<Goal[]>([
    { id: '1', title: 'Learn React Hooks', targetDate: '2025-06-20', completed: false, progress: 0 },
  ]);
  const [newGoal, setNewGoal] = useState('');
  const [reminders, setReminders] = useState<Reminder[]>([
    { id: '1', title: 'Daily Practice', time: '18:00', active: true },
  ]);
  const [newReminder, setNewReminder] = useState({ title: '', time: '09:00' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleExplain = async () => {
    if (!code.trim()) return;
    setIsExplaining(true);
    setExplanation(null);
    try {
      const result = await explainCode(code, language);
      setExplanation(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsExplaining(false);
    }
  };

  const handleGenerateCards = async (topicOverride?: string) => {
    const topic = topicOverride || flashcardTopic;
    if (!topic.trim()) return;
    setIsGeneratingCards(true);
    try {
      const cards = await generateFlashcards(topic, language);
      setFlashcards(cards);
      if (!topicOverride) setFlashcardTopic('');
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingCards(false);
    }
  };

  const flipCard = (id: string) => {
    setFlashcards(flashcards.map(c => c.id === id ? { ...c, isFlipped: !c.isFlipped } : c));
  };

  const saveSnapshot = () => {
    const snap: CodeSnapshot = {
      id: Date.now().toString(),
      title: explanation?.meaning.slice(0, 30) || "Untitled Snippet",
      code,
      language,
      date: new Date().toLocaleDateString()
    };
    setSnapshots([snap, ...snapshots]);
  };

  const handleComplete = async () => {
    if (!code.trim()) return;
    setIsCompleting(true);
    try {
      const completion = await completeCode(code, language);
      setCode(prev => prev + '\n' + completion);
    } catch (error) {
      console.error(error);
    } finally {
      setIsCompleting(false);
    }
  };

  const handleGenerateChallenge = async (topic?: string) => {
    const activeTopic = topic || challengeTopic;
    if (!activeTopic.trim()) return;
    setIsGeneratingChallenge(true);
    setValidationResult(null);
    try {
      const challenge = await generateChallenge(activeTopic, language);
      setCurrentChallenge(challenge);
      setCode(challenge.codeWithBlanks);
      setExplanation(null);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingChallenge(false);
    }
  };

  const handleValidateChallenge = async () => {
    if (!code.trim()) return;
    setIsValidating(true);
    try {
      const result = await validateChallenge(code, language);
      setValidationResult(result);
      if (result.isCorrect && activeLesson) {
        toggleStepComplete(activeLesson.goalId, activeLesson.stepId, true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsValidating(false);
    }
  };

  const toggleStepComplete = (goalId: string, stepId: string, forceState?: boolean) => {
    setGoals(prevGoals => {
      return prevGoals.map(goal => {
        if (goal.id !== goalId) return goal;
        const newRoadmap = goal.roadmap?.map(step => 
          step.id === stepId ? { ...step, completed: forceState !== undefined ? forceState : !step.completed } : step
        );
        const completedCount = newRoadmap?.filter(s => s.completed).length || 0;
        const totalCount = newRoadmap?.length || 1;
        const progress = Math.round((completedCount / totalCount) * 100);
        return { 
          ...goal, 
          roadmap: newRoadmap, 
          progress, 
          completed: progress === 100 
        };
      });
    });
  };

  const startLesson = async (goalId: string, step: RoadmapStep) => {
    setActiveLesson({ goalId, stepId: step.id, topic: step.text });
    setActiveTab('flashcards');
    handleGenerateCards(step.text);
  };

  const proceedToPractice = () => {
    if (!activeLesson) return;
    setActiveTab('editor');
    setIsChallengeMode(true);
    handleGenerateChallenge(activeLesson.topic);
  };

  const handleGenerateGoalRoadmap = async (goalId: string) => {
    setIsGeneratingRoadmap(goalId);
    try {
      const steps = await generateRoadmap(goals.find(g => g.id === goalId)!.title);
      setGoals(goals.map(g => g.id === goalId ? { ...g, roadmap: steps.map((text, i) => ({ id: `${goalId}-${i}`, text, completed: false })) } : g));
    } finally {
      setIsGeneratingRoadmap(null);
    }
  };

  const toggleGoal = (id: string) => {
    setGoals(goals.map(g => g.id === id ? { ...g, completed: !g.completed, progress: !g.completed ? 100 : 0 } : g));
  };

  const addGoal = () => {
    if (!newGoal) return;
    setGoals([...goals, { id: Date.now().toString(), title: newGoal, targetDate: new Date().toISOString().split('T')[0], completed: false, progress: 0 }]);
    setNewGoal('');
  };

  const addReminder = () => {
    if (!newReminder.title || !newReminder.time) return;
    setReminders([
      ...reminders,
      { id: Date.now().toString(), title: newReminder.title, time: newReminder.time, active: true }
    ]);
    setNewReminder({ title: '', time: '09:00' });
  };

  const exitMission = () => {
    setCurrentChallenge(null);
    setValidationResult(null);
    setChallengeTopic('');
    if (activeLesson) setActiveLesson(null);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-200">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 transition-transform duration-300 lg:relative lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-lg">
              <Code className="text-white h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">CodeMentor AI</h1>
          </div>

          <nav className="flex-1 px-4 space-y-1">
            <button onClick={() => { setActiveTab('editor'); setMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'editor' ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 shadow-inner' : 'hover:bg-slate-800'}`}>
              <BookOpen size={20} /> <span className="font-medium">Code Editor</span>
            </button>
            <button onClick={() => { setActiveTab('goals'); setMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'goals' ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 shadow-inner' : 'hover:bg-slate-800'}`}>
              <Target size={20} /> <span className="font-medium">Growth Plan</span>
            </button>
            <button onClick={() => { setActiveTab('flashcards'); setMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'flashcards' ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 shadow-inner' : 'hover:bg-slate-800'}`}>
              <Layers size={20} /> <span className="font-medium">Learning Cards</span>
            </button>
            <button onClick={() => { setActiveTab('reminders'); setMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'reminders' ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 shadow-inner' : 'hover:bg-slate-800'}`}>
              <Bell size={20} /> <span className="font-medium">Reminders</span>
            </button>
          </nav>

          <div className="p-4 mt-auto border-t border-slate-800">
             <div className="p-4 bg-slate-800/50 rounded-2xl">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Saved Snippets</p>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                   {snapshots.length === 0 && <p className="text-[10px] text-slate-600 italic">No snippets saved.</p>}
                   {snapshots.map(s => (
                     <div key={s.id} onClick={() => { setCode(s.code); setLanguage(s.language); setActiveTab('editor'); }} className="text-[10px] bg-slate-900 p-2 rounded border border-slate-800 cursor-pointer hover:border-indigo-500 transition-colors truncate">
                       {s.title}
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        {activeLesson && (
          <div className="h-12 bg-indigo-600 flex items-center justify-between px-6 shadow-xl z-20 animate-in slide-in-from-top duration-500">
            <div className="flex items-center gap-3 text-white text-xs font-bold uppercase tracking-wider">
               <GraduationCap size={16} />
               <span>Active Lesson: <span className="text-indigo-200">{activeLesson.topic}</span></span>
            </div>
            <div className="flex items-center gap-4">
               {activeTab === 'flashcards' && (
                  <button onClick={proceedToPractice} className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-3 py-1 rounded-lg text-[10px] font-black transition-all">
                    PROCEED TO PRACTICE <ArrowRight size={12} />
                  </button>
               )}
               <button onClick={() => setActiveLesson(null)} className="text-white/60 hover:text-white transition-colors">
                 <X size={18} />
               </button>
            </div>
          </div>
        )}

        <header className="h-16 border-b border-slate-800 bg-slate-950/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 text-slate-400" onClick={() => setMobileMenuOpen(true)}>
              <Menu size={24} />
            </button>
            <select value={language} onChange={(e) => setLanguage(e.target.value as ProgrammingLanguage)} className="bg-slate-800 border-none rounded-lg px-3 py-1 text-sm font-bold text-indigo-300 outline-none cursor-pointer">
              {Object.values(ProgrammingLanguage).map(lang => ( <option key={lang} value={lang}>{lang.toUpperCase()}</option> ))}
            </select>
            {!activeLesson && (
              <button onClick={() => setIsChallengeMode(!isChallengeMode)} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${isChallengeMode ? 'bg-rose-500 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
                <Zap size={14} className={isChallengeMode ? 'animate-pulse' : ''} /> {isChallengeMode ? 'Missions: ON' : 'Start Logic Mission'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
             {activeTab === 'editor' && !currentChallenge && (
               <>
                <button onClick={saveSnapshot} className="p-2 text-slate-500 hover:text-white transition-colors" title="Save Snippet">
                  <Save size={18} />
                </button>
                <button onClick={handleComplete} disabled={isCompleting} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-400 rounded-lg text-sm font-semibold transition-all">
                  {isCompleting ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />} Auto-Complete
                </button>
                <button onClick={handleExplain} disabled={isExplaining} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold shadow-lg shadow-indigo-600/20">
                  {isExplaining ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} />} Explain Code
                </button>
               </>
             )}
             {currentChallenge && (
               <div className="flex items-center gap-3">
                  <div className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase flex items-center gap-2 border transition-all ${blanksRemaining === 0 ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-rose-500/10 border-rose-500/50 text-rose-400 animate-pulse'}`}>
                    <ListChecks size={14} /> {blanksRemaining === 0 ? 'READY TO CHECK' : `${blanksRemaining} BLANKS LEFT`}
                  </div>
                  <button onClick={handleValidateChallenge} disabled={isValidating || blanksRemaining > 0} className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-bold shadow-lg shadow-emerald-600/20 disabled:opacity-50">
                    {isValidating ? <Loader2 className="animate-spin" size={16} /> : <Rocket size={16} />} Launch Check
                  </button>
                  <button onClick={exitMission} className="p-2 text-slate-500 hover:text-rose-500 transition-colors" title="Exit Mission">
                    <X size={20} />
                  </button>
               </div>
             )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-950">
          {activeTab === 'editor' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-full min-h-[500px]">
              <div className="xl:col-span-2 flex flex-col gap-4">
                {isChallengeMode && !currentChallenge && (
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mb-4 animate-in fade-in duration-500">
                    <div className="flex items-center gap-3 mb-6">
                       <Zap className="text-rose-500" size={32} />
                       <div>
                          <h2 className="text-2xl font-black text-white">Logic Lab</h2>
                          <p className="text-sm text-slate-400 font-medium">Test your skills by completing logical gaps in code.</p>
                       </div>
                    </div>

                    <div className="space-y-6">
                       <div>
                          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">Quick Starts</p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {SUGGESTED_MISSIONS.map(topic => (
                              <button key={topic} onClick={() => handleGenerateChallenge(topic)} className="p-4 bg-slate-800 hover:bg-rose-500/10 border border-slate-700 rounded-2xl text-xs font-bold text-slate-300 text-left transition-all hover:border-rose-500/40">
                                {topic}
                              </button>
                            ))}
                          </div>
                       </div>

                       <div className="pt-4 border-t border-slate-800">
                          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">Custom Mission</p>
                          <div className="flex gap-2">
                             <input 
                               type="text" 
                               value={challengeTopic} 
                               onChange={(e) => setChallengeTopic(e.target.value)}
                               placeholder="Enter any topic..." 
                               className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-rose-500 outline-none transition-all shadow-inner font-bold"
                             />
                             <button onClick={() => handleGenerateChallenge()} disabled={isGeneratingChallenge || !challengeTopic.trim()} className="bg-rose-600 hover:bg-rose-500 text-white px-8 rounded-2xl font-black uppercase text-xs tracking-widest transition-all disabled:opacity-50 shadow-lg shadow-rose-950/20">
                               {isGeneratingChallenge ? <Loader2 className="animate-spin" /> : 'Deploy'}
                             </button>
                          </div>
                       </div>
                    </div>
                  </div>
                )}

                {currentChallenge && (
                   <div className="bg-indigo-900/10 border-l-4 border-indigo-500 p-6 rounded-r-3xl mb-4 animate-in slide-in-from-top-4 duration-300">
                      <div className="flex items-center gap-3 mb-2">
                         <Flag size={18} className="text-indigo-400" />
                         <h3 className="text-xs font-black text-indigo-300 uppercase tracking-[0.2em]">Current Objective</h3>
                      </div>
                      <p className="text-slate-200 text-sm leading-relaxed">{currentChallenge.instructions}</p>
                   </div>
                )}

                <div className={`flex-1 relative rounded-2xl border bg-slate-900 overflow-hidden shadow-2xl transition-all duration-500 ${currentChallenge ? 'border-rose-500/40 ring-4 ring-rose-500/5' : 'border-slate-800'}`}>
                  <textarea 
                    value={code} 
                    onChange={(e) => setCode(e.target.value)} 
                    className="w-full h-full bg-transparent p-12 code-font text-sm leading-relaxed resize-none outline-none text-indigo-100/90 font-medium" 
                    spellCheck={false} 
                  />
                  {currentChallenge && blanksRemaining > 0 && (
                    <div className="absolute bottom-8 right-8 animate-in fade-in duration-700 pointer-events-none">
                      <div className="bg-rose-600 text-white px-4 py-2 rounded-full text-[10px] font-black tracking-widest flex items-center gap-2 shadow-2xl border border-rose-400/50">
                        <MousePointer2 size={12} className="animate-pulse" /> FILL THE GAPS
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-6">
                <div className={`rounded-3xl p-6 h-fit min-h-[300px] shadow-2xl border transition-all duration-500 ${validationResult ? (validationResult.isCorrect ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-rose-950/20 border-rose-500/30') : 'bg-slate-900 border-slate-800'}`}>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-bold text-slate-100 flex items-center gap-2 uppercase text-xs tracking-widest">
                      {validationResult ? <ShieldAlert className={validationResult.isCorrect ? 'text-emerald-500' : 'text-rose-500'} /> : <Sparkles className="text-indigo-400" />} 
                      {validationResult ? 'Mission Feedback' : 'Mentor Guidance'}
                    </h2>
                  </div>
                  
                  {validationResult ? (
                    <div className="space-y-6 animate-in zoom-in duration-300">
                       <div className={`p-6 rounded-2xl text-sm leading-relaxed font-bold ${validationResult.isCorrect ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'}`}>
                          {validationResult.feedback}
                       </div>
                       {validationResult.isCorrect && activeLesson && (
                         <button onClick={() => { exitMission(); setActiveTab('goals'); }} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase text-xs tracking-widest transition-all">
                            Back to Growth Plan
                         </button>
                       )}
                       <button onClick={exitMission} className={`w-full py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl transition-all ${validationResult.isCorrect ? 'hidden' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
                          Try Again
                       </button>
                    </div>
                  ) : explanation ? (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                      <p className="text-sm text-slate-300 italic leading-relaxed border-l-2 border-indigo-600 pl-4">"{explanation.meaning}"</p>
                      <ul className="space-y-2">
                        {explanation.tips.map((tip, idx) => (
                          <li key={idx} className="text-xs text-slate-400 flex gap-2">
                            <ChevronRight size={14} className="text-indigo-500 shrink-0" /> {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                       <div className="w-16 h-16 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center mb-4 opacity-50">
                          <Rocket size={24} className="text-slate-600" />
                       </div>
                       <p className="text-xs font-black text-slate-700 uppercase tracking-widest max-w-[150px]">Mentorship standby...</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'flashcards' && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
              <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl">
                 <h2 className="text-2xl font-black mb-2">AI Flashcard Generator</h2>
                 <p className="text-slate-400 text-sm mb-6">Test your memory on specific programming concepts.</p>
                 <div className="flex gap-2">
                    <input type="text" value={flashcardTopic} onChange={(e) => setFlashcardTopic(e.target.value)} placeholder="Topic (e.g. Memory Management)" className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500" />
                    <button onClick={() => handleGenerateCards()} disabled={isGeneratingCards} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 rounded-xl font-bold flex items-center gap-2 transition-all">
                      {isGeneratingCards ? <Loader2 className="animate-spin" size={16} /> : <Layers size={16} />} Generate Deck
                    </button>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
                 {flashcards.map(card => (
                   <div key={card.id} onClick={() => flipCard(card.id)} className="relative h-48 cursor-pointer group perspective-1000">
                      <div className={`relative w-full h-full transition-all duration-500 transform-style-3d ${card.isFlipped ? 'rotate-y-180' : ''}`}>
                         <div className="absolute inset-0 bg-slate-900 border border-slate-800 rounded-3xl p-8 flex items-center justify-center backface-hidden shadow-xl">
                            <p className="font-bold text-center text-indigo-400">{card.front}</p>
                            <div className="absolute bottom-4 right-6 text-[8px] font-black uppercase tracking-widest text-slate-600">FRONT</div>
                         </div>
                         <div className="absolute inset-0 bg-indigo-900/10 border border-indigo-500/30 rounded-3xl p-8 flex items-center justify-center backface-hidden rotate-y-180 shadow-inner">
                            <p className="text-sm text-center text-slate-200 leading-relaxed">{card.back}</p>
                            <div className="absolute bottom-4 right-6 text-[8px] font-black uppercase tracking-widest text-indigo-500">BACK</div>
                         </div>
                      </div>
                   </div>
                 ))}
                 {flashcards.length === 0 && !isGeneratingCards && (
                   <div className="col-span-full py-20 text-center opacity-30 text-xs font-black uppercase tracking-widest">No cards generated yet</div>
                 )}
              </div>
            </div>
          )}

          {activeTab === 'goals' && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in pb-20">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 p-10 rounded-[2.5rem] border border-slate-800 shadow-2xl">
                <div className="flex-1">
                  <h2 className="text-3xl font-black text-white mb-2">Growth Plan</h2>
                  <p className="text-slate-400 text-sm">Design your roadmap. You can skip already learned steps by clicking the checkbox.</p>
                </div>
                <div className="flex gap-2 bg-slate-950 p-2 rounded-2xl border border-slate-800 w-full md:w-auto">
                  <input type="text" value={newGoal} onChange={(e) => setNewGoal(e.target.value)} placeholder="New Goal (e.g. Master Go)..." className="bg-transparent px-4 py-2 text-sm outline-none flex-1 min-w-[200px] text-white font-semibold" />
                  <button onClick={addGoal} className="bg-indigo-600 hover:bg-indigo-500 px-6 py-2 rounded-xl text-xs font-black text-white transition-all">Add</button>
                </div>
              </div>

              <div className="grid gap-8">
                {goals.map(goal => (
                  <div key={goal.id} className="p-8 rounded-[2rem] border bg-slate-900 border-slate-800 hover:border-indigo-500/40 transition-all duration-700">
                    <div className="flex items-start justify-between gap-6 mb-8">
                      <div className="flex gap-6">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black shadow-lg transition-all ${goal.completed ? 'bg-emerald-500 text-white' : 'bg-indigo-500/20 text-indigo-400'}`}>
                          {goal.progress}%
                        </div>
                        <div>
                          <h3 className={`font-black text-2xl mb-1 ${goal.completed ? 'text-slate-500 line-through' : 'text-white'}`}>{goal.title}</h3>
                          <div className="flex items-center gap-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            <Clock size={12} /> Target: {goal.targetDate}
                          </div>
                        </div>
                      </div>
                      {!goal.roadmap && !goal.completed && (
                         <button onClick={() => handleGenerateGoalRoadmap(goal.id)} disabled={isGeneratingRoadmap === goal.id} className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-indigo-900/40 active:scale-95">
                           {isGeneratingRoadmap === goal.id ? <Loader2 size={14} className="animate-spin" /> : <Map size={14} />} Design Roadmap
                         </button>
                      )}
                    </div>

                    {goal.roadmap && (
                       <div className="grid grid-cols-1 gap-3">
                          {goal.roadmap.map((step, idx) => (
                            <div 
                              key={step.id} 
                              className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${
                                step.completed 
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                                : 'bg-slate-950 border-slate-800 text-slate-200'
                              }`}
                            >
                               <div className="flex items-center gap-4 flex-1">
                                  <button 
                                    onClick={() => toggleStepComplete(goal.id, step.id)}
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step.completed ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'}`}
                                  >
                                    {step.completed ? <CheckCircle size={16} /> : idx + 1}
                                  </button>
                                  <span className={`font-bold text-sm ${step.completed ? 'line-through opacity-60' : ''}`}>{step.text}</span>
                               </div>
                               <div className="flex items-center gap-3">
                                  {!step.completed && (
                                    <button 
                                      onClick={() => startLesson(goal.id, step)}
                                      className="flex items-center gap-1.5 text-indigo-400 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors"
                                    >
                                       Learn Now <ArrowRight size={14} />
                                    </button>
                                  )}
                                  {step.completed && (
                                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Learned</span>
                                  )}
                               </div>
                            </div>
                          ))}
                       </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reminders' && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in pb-20">
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl">
                  <div className="flex-1">
                    <h2 className="text-3xl font-black">Focus Reminders</h2>
                    <p className="text-slate-400 text-sm">Keep your coding habits sharp with custom study alerts.</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <input 
                      type="text" 
                      value={newReminder.title} 
                      onChange={(e) => setNewReminder({...newReminder, title: e.target.value})}
                      placeholder="Practice Task..." 
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold"
                    />
                    <input 
                      type="time" 
                      value={newReminder.time} 
                      onChange={(e) => setNewReminder({...newReminder, time: e.target.value})}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-indigo-400"
                    />
                    <button onClick={addReminder} className="bg-indigo-600 hover:bg-indigo-500 px-6 py-2 rounded-xl text-xs font-black text-white transition-all flex items-center justify-center gap-2">
                       <Plus size={16} /> Add
                    </button>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {reminders.map(rem => (
                   <div key={rem.id} className="p-6 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-between hover:border-indigo-500/30 transition-all group">
                      <div className="flex items-center gap-4">
                         <div className="bg-indigo-500/10 p-3 rounded-2xl text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all"><Bell size={24} /></div>
                         <div>
                            <p className="font-bold">{rem.title}</p>
                            <p className="text-xs text-slate-500 flex items-center gap-1 font-mono uppercase">
                               <Clock size={10} /> {rem.time}
                            </p>
                         </div>
                      </div>
                      <button onClick={() => setReminders(reminders.filter(r => r.id !== rem.id))} className="text-slate-700 hover:text-rose-500 transition-colors p-2">
                         <Trash2 size={20} />
                      </button>
                   </div>
                 ))}
                 {reminders.length === 0 && (
                   <div className="col-span-full py-20 text-center opacity-30 text-xs font-black uppercase tracking-widest">No reminders set</div>
                 )}
               </div>
            </div>
          )}
        </div>

        {mobileMenuOpen && <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />}
      </main>
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};

export default App;