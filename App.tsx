
import React, { useState, useRef, useEffect } from 'react';
import { OrbitSkill, Message, Language } from './types';
import { generateOrbitResponse } from './services/geminiService';
import SkillButton from './components/SkillButton';
import ChatBubble from './components/ChatBubble';

const Icons = {
  Code: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>,
  Chart: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>,
  Palette: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r=".5"></circle><circle cx="17.5" cy="10.5" r=".5"></circle><circle cx="8.5" cy="7.5" r=".5"></circle><circle cx="6.5" cy="12.5" r=".5"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.92 0 1.76-.14 2.5-.42l1.58-.6a4 4 0 0 1 2.84 0l1.58.6c.74.28 1.58.42 2.5.42 5.5 0 10-4.5 10-10S17.5 2 12 2z"></path></svg>,
  Planet: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M2 12h20"></path><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>,
  Send: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>,
  Trash: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [currentSkill, setCurrentSkill] = useState<OrbitSkill>(OrbitSkill.GENERAL);
  const [language, setLanguage] = useState<Language>('EN');
  const [isLoading, setIsLoading] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.slice(-6).map(msg => ({
        role: msg.role === 'user' ? 'user' as const : 'model' as const,
        parts: [{ text: msg.content }]
      }));

      const responseText = await generateOrbitResponse(input, currentSkill, history, language);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText,
        timestamp: new Date(),
        skill: currentSkill
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("OrbitAI connection error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: language === 'UA' 
          ? "Вибачте, сталася помилка з'єднання. Спробуйте ще раз." 
          : "Sorry, a connection error occurred. Please try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const hasMessages = messages.length > 0;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 orbit-gradient">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-slate-900/40 border-r border-slate-800/60 p-6">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.4)]">
            {Icons.Planet}
          </div>
          <div>
            <h1 className="font-space font-bold text-xl tracking-tight text-white">OrbitAI</h1>
            <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold">Intelligence 1.5</p>
          </div>
        </div>

        {/* Language Selection */}
        <div className="mb-8 px-2">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-3">Language / Мова</p>
          <div className="flex gap-2 bg-slate-900/50 p-1 rounded-xl border border-slate-800">
            {(['EN', 'UA'] as Language[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  language === lang 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <nav className="flex flex-col gap-3 flex-1 overflow-y-auto">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1 px-2">Assistant Mode</p>
          <SkillButton skill={OrbitSkill.GENERAL} active={currentSkill === OrbitSkill.GENERAL} onClick={setCurrentSkill} icon={Icons.Planet} />
          <SkillButton skill={OrbitSkill.DEEP_CODING} active={currentSkill === OrbitSkill.DEEP_CODING} onClick={setCurrentSkill} icon={Icons.Code} />
          <SkillButton skill={OrbitSkill.DATA_ANALYSIS} active={currentSkill === OrbitSkill.DATA_ANALYSIS} onClick={setCurrentSkill} icon={Icons.Chart} />
          <SkillButton skill={OrbitSkill.CREATIVE_MODELING} active={currentSkill === OrbitSkill.CREATIVE_MODELING} onClick={setCurrentSkill} icon={Icons.Palette} />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800/60">
          <button 
            onClick={clearChat}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-slate-800/30 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all border border-slate-800 hover:border-red-500/30"
          >
            {Icons.Trash}
            <span className="text-sm font-medium">{language === 'UA' ? 'Очистити чат' : 'Clear Chat'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Mobile Header */}
        <header className="flex items-center justify-between lg:hidden p-4 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md z-10">
           <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
              {Icons.Planet}
            </div>
            <span className="font-space font-bold">OrbitAI</span>
          </div>
          <div className="flex gap-2">
            <select 
              className="bg-slate-800 text-[10px] border border-slate-700 rounded-md px-2 py-1 outline-none text-slate-300"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
            >
              <option value="EN">EN</option>
              <option value="UA">UA</option>
            </select>
            <select 
              className="bg-slate-800 text-[10px] border border-slate-700 rounded-md px-2 py-1 outline-none text-slate-300"
              value={currentSkill}
              onChange={(e) => setCurrentSkill(e.target.value as OrbitSkill)}
            >
              {Object.values(OrbitSkill).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </header>

        {/* Message Container */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-4 scroll-smooth">
          {!hasMessages ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <div className="w-24 h-24 rounded-full bg-indigo-600/10 flex items-center justify-center border border-indigo-500/20 mb-10 animate-pulse shadow-[0_0_60px_rgba(79,70,229,0.15)]">
                <div className="w-14 h-14 text-indigo-400">{Icons.Planet}</div>
              </div>
              <h2 className="text-4xl md:text-6xl font-space font-bold text-white mb-6 tracking-tight max-w-2xl">
                {language === 'UA' ? 'Чим я можу допомогти сьогодні?' : 'How can I help you today?'}
              </h2>
              <p className="text-slate-400 max-w-lg mx-auto text-lg md:text-xl font-light">
                {language === 'UA' 
                  ? 'Запитайте мене про що завгодно: від коду до складних даних.' 
                  : 'Ask me anything: from complex code to data insights.'}
              </p>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto w-full">
              {messages.map((msg) => (
                <ChatBubble key={msg.id} message={msg} />
              ))}
              
              {isLoading && (
                <div className="flex justify-start mb-6">
                  <div className="bg-indigo-950/20 border border-indigo-500/20 px-6 py-4 rounded-2xl">
                    <div className="flex gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-indigo-500 animate-[bounce_1s_infinite_0ms]"></div>
                      <div className="w-2 h-2 rounded-full bg-indigo-500 animate-[bounce_1s_infinite_200ms]"></div>
                      <div className="w-2 h-2 rounded-full bg-indigo-500 animate-[bounce_1s_infinite_400ms]"></div>
                    </div>
                    <span className="text-[11px] text-indigo-400 font-bold uppercase tracking-[0.2em]">OrbitAi 1.5 Thinking</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Input Section */}
        <div className="p-4 md:p-10 pt-0">
          <div className="max-w-4xl mx-auto">
            <form 
              onSubmit={handleSubmit}
              className="relative group flex items-center bg-slate-900/60 backdrop-blur-2xl border border-slate-700/40 rounded-3xl focus-within:border-indigo-500/40 transition-all shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden"
            >
              <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder={language === 'UA' ? 'Напишіть повідомлення...' : 'Type a message...'}
                className="w-full bg-transparent border-none text-slate-100 placeholder-slate-500 py-5 px-6 pr-16 focus:outline-none resize-none min-h-[64px] max-h-48 text-lg"
                rows={1}
              />
              <button 
                type="submit"
                disabled={isLoading || !input.trim()}
                className={`absolute right-4 p-3 rounded-2xl transition-all ${
                  input.trim() && !isLoading 
                    ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20' 
                    : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                }`}
              >
                {Icons.Send}
              </button>
            </form>
            <div className="mt-4 flex justify-center items-center">
               <span className="h-[1px] flex-1 bg-slate-800/50"></span>
               <p className="mx-4 text-[11px] text-indigo-400/40 font-bold uppercase tracking-[0.3em] whitespace-nowrap">
                OrbitAi 1.5 Thinking
              </p>
               <span className="h-[1px] flex-1 bg-slate-800/50"></span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
