
import React from 'react';
import { Message, OrbitSkill } from '../types';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] md:max-w-[70%] group`}>
        <div className="flex items-center gap-2 mb-1.5 px-1">
          <span className={`text-[10px] uppercase tracking-widest font-bold ${isUser ? 'text-indigo-400' : 'text-cyan-400'}`}>
            {isUser ? 'User' : 'OrbitAI'}
          </span>
          {message.skill && !isUser && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
              {message.skill}
            </span>
          )}
          <span className="text-[10px] text-slate-600">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        
        <div className={`relative px-5 py-4 rounded-2xl border leading-relaxed whitespace-pre-wrap ${
          isUser 
            ? 'bg-slate-900 border-slate-700 text-slate-200' 
            : 'bg-indigo-950/30 border-indigo-500/20 text-indigo-50 shadow-sm'
        }`}>
          {message.content}
          
          {/* Subtle glow for AI messages */}
          {!isUser && (
            <div className="absolute inset-0 bg-indigo-500/5 blur-xl -z-10 rounded-2xl" />
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
