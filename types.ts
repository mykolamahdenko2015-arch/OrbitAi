
export enum OrbitSkill {
  DEEP_CODING = 'Deep Coding',
  DATA_ANALYSIS = 'Data Analysis',
  CREATIVE_MODELING = 'Creative Modeling',
  GENERAL = 'General Intelligence'
}

export type Language = 'EN' | 'UA';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  skill?: OrbitSkill;
}

export interface OrbitState {
  currentSkill: OrbitSkill;
  messages: Message[];
  isLoading: boolean;
  language: Language;
}
