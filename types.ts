
export enum ProgrammingLanguage {
  PYTHON = 'python',
  JAVASCRIPT = 'javascript',
  TYPESCRIPT = 'typescript',
  CPP = 'cpp',
  JAVA = 'java',
  RUST = 'rust',
  PHP = 'php',
  GO = 'go',
  RUBY = 'ruby',
  SWIFT = 'swift',
  KOTLIN = 'kotlin',
  SQL = 'sql',
  CSHARP = 'csharp',
  DART = 'dart',
  SCALA = 'scala',
  MATLAB = 'matlab',
  HTML = 'html',
  CSS = 'css'
}

export interface RoadmapStep {
  id: string;
  text: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  targetDate: string;
  completed: boolean;
  progress: number;
  roadmap?: RoadmapStep[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  isFlipped: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  time: string;
  active: boolean;
}

export interface AIExplanation {
  meaning: string;
  tips: string[];
  complexity: string;
}

export interface Challenge {
  instructions: string;
  codeWithBlanks: string;
}

export interface ChallengeValidation {
  isCorrect: boolean;
  feedback: string;
}

export interface CodeSnapshot {
  id: string;
  title: string;
  language: ProgrammingLanguage;
  code: string;
  date: string;
}
