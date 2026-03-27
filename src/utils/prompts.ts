import { readFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export interface Prompts {
  resumeEvaluator: string;
  roleMatcher: string;
  seniorityChecker: string;
  interviewQuestionGenerator: string;
  recommendationAgent: string;
  resume: string;
  jobRole: string;
}

async function loadPrompt(filePath: string): Promise<string> {
  return readFile(filePath, 'utf-8');
}

export async function loadAllPrompts(): Promise<Prompts> {
  const nodesDir = join(__dirname, '..', 'nodes');
  const assetsDir = join(__dirname, '..', 'assets');

  const [
    resumeEvaluator,
    roleMatcher,
    seniorityChecker,
    interviewQuestionGenerator,
    recommendationAgent,
    resume,
    jobRole,
  ] = await Promise.all([
    loadPrompt(join(nodesDir, 'resume-evaluator', 'system-prompt.md')),
    loadPrompt(join(nodesDir, 'role-matcher', 'system-prompt.md')),
    loadPrompt(join(nodesDir, 'seniority-checker', 'system-prompt.md')),
    loadPrompt(join(nodesDir, 'interview-question-generator', 'system-prompt.md')),
    loadPrompt(join(nodesDir, 'recommendation-agent', 'system-prompt.md')),
    loadPrompt(join(assetsDir, 'resume.md')),
    loadPrompt(join(assetsDir, 'job-role.md')),
  ]);

  return {
    resumeEvaluator,
    roleMatcher,
    seniorityChecker,
    interviewQuestionGenerator,
    recommendationAgent,
    resume,
    jobRole,
  };
}
