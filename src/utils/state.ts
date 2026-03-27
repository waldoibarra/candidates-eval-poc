import { Annotation } from '@langchain/langgraph';
import type {
  Resume,
  ExtractedProfile,
  JobRole,
  MatchResult,
  InterviewQuestions,
  SeniorityAssessment,
} from '../types';
import type { Prompts } from './prompts';

export interface Recommendation {
  decision: 'hire' | 'no_hire';
  summary: string;
}

export interface CandidateEvaluationState {
  resume: Resume | null;
  jobRole: JobRole | null;
  extractedProfile: ExtractedProfile | null;
  matchResult: MatchResult | null;
  seniorityAssessment: SeniorityAssessment | null;
  interviewQuestions: InterviewQuestions | null;
  interviewNotes?: string;
  recommendation?: Recommendation;
  promptForNotes: boolean;
  prompts?: Prompts;
}

export const StateAnnotation = Annotation.Root({
  resume: Annotation<Resume | null>,
  jobRole: Annotation<JobRole | null>,
  extractedProfile: Annotation<ExtractedProfile | null>,
  matchResult: Annotation<MatchResult | null>,
  seniorityAssessment: Annotation<SeniorityAssessment | null>,
  interviewQuestions: Annotation<InterviewQuestions | null>,
  interviewNotes: Annotation<string | undefined>,
  recommendation: Annotation<Recommendation | undefined>,
  promptForNotes: Annotation<boolean>,
  prompts: Annotation<Prompts | undefined>,
});

export type WorkflowState = typeof StateAnnotation.State;
