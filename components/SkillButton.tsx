
import React from 'react';
import { OrbitSkill } from '../types';

interface SkillButtonProps {
  skill: OrbitSkill;
  active: boolean;
  onClick: (skill: OrbitSkill) => void;
  icon: React.ReactNode;
}

const SkillButton: React.FC<SkillButtonProps> = ({ skill, active, onClick, icon }) => {
  return (
    <button
      onClick={() => onClick(skill)}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 border ${
        active 
          ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-100 shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
          : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:bg-slate-800/80 hover:border-slate-700'
      }`}
    >
      <span className={`transition-colors ${active ? 'text-indigo-400' : 'text-slate-500'}`}>
        {icon}
      </span>
      <span className="font-medium text-sm whitespace-nowrap">{skill}</span>
    </button>
  );
};

export default SkillButton;
