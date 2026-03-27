import 'dotenv/config';
import { StateGraph, START, END, MemorySaver } from '@langchain/langgraph';
import { StateAnnotation, type WorkflowState } from './utils/state';
import type { Resume, JobRole } from './types';
import { resumeEvaluatorNode } from './nodes/resume-evaluator/node';
import { roleMatcherNode } from './nodes/role-matcher/node';
import { seniorityCheckerNode } from './nodes/seniority-checker/node';
import { interviewQuestionGeneratorNode } from './nodes/interview-question-generator/node';
import { interviewNotesPromptNode } from './nodes/interview-notes-prompt/node';
import { recommendationNode } from './nodes/recommendation-agent/node';
import { loadAllPrompts, type Prompts } from './utils/prompts';

function shouldProceedAfterMatch(
  state: WorkflowState,
): 'seniorityChecker' | 'end' {
  if (state.matchResult?.isMatch) {
    return 'seniorityChecker';
  }
  return 'end';
}

function shouldGenerateQuestions(
  state: WorkflowState,
): 'interviewQuestionGenerator' | 'end' {
  if (state.seniorityAssessment) {
    return 'interviewQuestionGenerator';
  }
  return 'end';
}

export function buildGraph() {
  const checkpointer = new MemorySaver();

  const graph = new StateGraph(StateAnnotation)
    .addNode('resumeEvaluator', resumeEvaluatorNode)
    .addNode('roleMatcher', roleMatcherNode)
    .addNode('seniorityChecker', seniorityCheckerNode)
    .addNode('interviewQuestionGenerator', interviewQuestionGeneratorNode)
    .addNode('promptForNotesNode', interviewNotesPromptNode)
    .addNode('recommendationNode', recommendationNode)
    .addEdge(START, 'resumeEvaluator')
    .addEdge('resumeEvaluator', 'roleMatcher')
    .addConditionalEdges('roleMatcher', shouldProceedAfterMatch, {
      seniorityChecker: 'seniorityChecker',
      end: END,
    })
    .addConditionalEdges('seniorityChecker', shouldGenerateQuestions, {
      interviewQuestionGenerator: 'interviewQuestionGenerator',
      end: END,
    })
    .addEdge('interviewQuestionGenerator', 'promptForNotesNode')
    .addEdge('promptForNotesNode', 'recommendationNode')
    .addEdge('recommendationNode', END);

  return graph.compile({ checkpointer });
}

export async function runCandidateEvaluation(
  resume: Resume,
  jobRole: JobRole,
  interviewNotes?: string,
  promptForNotes: boolean = false,
  prompts?: Prompts,
): Promise<WorkflowState> {
  const graph = buildGraph();

  const initialState: WorkflowState = {
    resume,
    jobRole,
    extractedProfile: null,
    matchResult: null,
    seniorityAssessment: null,
    interviewQuestions: null,
    interviewNotes,
    recommendation: undefined,
    promptForNotes,
    prompts,
  };

  console.log('\n' + '='.repeat(60));
  console.log('Starting Candidate Evaluation Workflow');
  console.log('='.repeat(60) + '\n');

  const config = { configurable: { thread_id: 'candidate-evaluation-1' } };

  const result = await graph.invoke(initialState, config);

  console.log('\n' + '='.repeat(60));
  console.log('Workflow Complete');
  console.log('='.repeat(60) + '\n');

  return result;
}

export async function invokeAgent() {
  const prompts: Prompts = await loadAllPrompts();

  const sampleResume: Resume = {
    rawText: prompts.resume,
  };

  const sampleJobRoleText = prompts.jobRole;
  const requiredSkillsMatch = sampleJobRoleText.match(/Required Skills:\s*([\s\S]*?)(?:Preferred Skills:|$)/);
  const preferredSkillsMatch = sampleJobRoleText.match(/Preferred Skills:\s*([\s\S]*)$/);

  const sampleJobRole: JobRole = {
    title: 'Full Stack Developer',
    description: 'Looking for an experienced full stack developer to join our team.',
    requiredSkills: requiredSkillsMatch
      ? requiredSkillsMatch[1].split('\n').map((s) => s.trim()).filter(Boolean)
      : [],
    preferredSkills: preferredSkillsMatch
      ? preferredSkillsMatch[1].split('\n').map((s) => s.trim()).filter(Boolean)
      : [],
  };

  const sampleInterviewNotes = `
The candidate demonstrated strong technical skills during the interview.
They were able to explain microservices architecture in detail and showed
good understanding of CI/CD pipelines. Some concerns about their experience
with AWS and Kubernetes - they have used Docker but not at scale. Good
communication skills and seemed eager to learn. Would recommend for hire
with some on-the-job training for cloud technologies.
  `.trim();

  console.log('\n--- Running candidate evaluation workflow ---\n');
  const result = await runCandidateEvaluation(
    sampleResume,
    sampleJobRole,
    sampleInterviewNotes,
    false,
    prompts,
  );

  console.log('\n--- FINAL RESULTS ---\n');

  console.log('Candidate Profile:');
  console.log('- Skills:', result.extractedProfile?.skills.join(', '));
  console.log(
    '- Experience:',
    result.extractedProfile?.experience.length,
    'positions',
  );
  console.log(
    '- Education:',
    result.extractedProfile?.education.length,
    'degrees',
  );

  console.log('\nMatch Results:');
  console.log('- Match Score:', result.matchResult?.score + '%');
  console.log('- Is Match:', result.matchResult?.isMatch ? 'YES' : 'NO');
  console.log('- Reasoning:', result.matchResult?.reasoning);
  console.log(
    '- Matched Skills:',
    result.matchResult?.matchedSkills.join(', '),
  );
  console.log(
    '- Missing Skills:',
    result.matchResult?.missingSkills.join(', '),
  );

  if (result.seniorityAssessment) {
    console.log('\nSeniority Assessment:');
    console.log('- Level:', result.seniorityAssessment.level);
    console.log(
      '- Years of Experience:',
      result.seniorityAssessment.yearsOfExperience,
    );
    console.log('- Reasoning:', result.seniorityAssessment.reasoning);
  }

  if (result.interviewQuestions) {
    console.log('\nInterview Questions:');
    result.interviewQuestions.questions.forEach((q, i) => {
      console.log(`${i + 1}. [${q.category}] [${q.difficulty}] ${q.question}`);
    });
    console.log(
      '\nFocus Areas:',
      result.interviewQuestions.focusAreas.join(', '),
    );
  }

  if (result.interviewNotes) {
    console.log('\nInterview Notes:');
    console.log(result.interviewNotes.substring(0, 200) + '...');
  }

  if (result.recommendation) {
    console.log('\n--- RECOMMENDATION ---');
    console.log(
      `Decision: ${result.recommendation.decision === 'hire' ? 'HIRE' : 'NO HIRE'}`,
    );
    console.log('\nSummary:');
    console.log(result.recommendation.summary);
  }

  console.log('\n');
}
