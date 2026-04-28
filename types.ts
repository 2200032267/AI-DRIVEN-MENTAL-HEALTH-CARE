

export interface User {
  username: string;
  name: string;
  password?: string; // In a real app, this would be a hash
}

export interface AnalysisResult {
  mood: 'Positive' | 'Neutral' | 'Negative' | 'Mixed';
  summary: string;
  keywords: string[];
  suggestion: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  analysis?: AnalysisResult;
}

export interface GeneratedQuestion {
  question_text: string;
}

export interface PsychTestResult {
  id: string;
  date: string;
  testType: string;
  score: number;
  level: 'Minimal' | 'Mild' | 'Moderate' | 'Severe';
  interpretation: string;
}

export interface Psychologist {
  id: string;
  name: string;
  avatar: string;
  specialties: string[];
  bio: string;
  email: string;
  phone: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  isUnlocked: (entries: JournalEntry[], testResults: PsychTestResult[], streak: number) => boolean;
}

export interface ShareableReportData {
    entries: JournalEntry[];
    testResults: PsychTestResult[];
    dateRange: string;
}

export interface ShareableReport {
  id: string;
  createdAt: string;
  data: ShareableReportData;
}