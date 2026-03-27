export interface Resume {
  rawText: string;
}

export interface ExtractedProfile {
  name?: string;
  email?: string;
  phone?: string;
  skills: string[];
  experience: WorkExperience[];
  education: Education[];
}

export interface WorkExperience {
  title: string;
  company: string;
  duration: string;
  description: string;
}

export interface Education {
  degree: string;
  institution: string;
  year?: string;
}

export interface JobRole {
  title: string;
  description: string;
  requiredSkills: string[];
  preferredSkills?: string[];
}

export interface MatchResult {
  isMatch: boolean;
  score: number;
  reasoning: string;
  matchedSkills: string[];
  missingSkills: string[];
}

export interface InterviewQuestions {
  questions: Question[];
  focusAreas: string[];
}

export interface Question {
  question: string;
  category: 'technical' | 'behavioral' | 'situational';
  skillArea: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export type SeniorityLevel = 'junior' | 'mid' | 'senior' | 'architect';

export interface SeniorityAssessment {
  level: SeniorityLevel;
  reasoning: string;
  yearsOfExperience: number;
  indicators: string[];
}
