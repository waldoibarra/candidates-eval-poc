import type { WorkflowState } from '../../utils/state';
import type { InterviewQuestions } from '../../types';
import { createModel } from '../../utils/create-model';

const model = createModel();

export async function interviewQuestionGeneratorNode(
  state: WorkflowState,
): Promise<Partial<WorkflowState>> {
  const { extractedProfile, matchResult, jobRole, seniorityAssessment, prompts } = state;

  if (!extractedProfile || !matchResult || !jobRole) {
    throw new Error(
      'Missing required state: extractedProfile, matchResult, and jobRole are required',
    );
  }

  if (!prompts?.interviewQuestionGenerator) {
    throw new Error('Missing required state: prompts are required');
  }

  const response = await model.invoke([
    { role: 'system', content: prompts.interviewQuestionGenerator },
    {
      role: 'user',
      content: `
Candidate Profile:
- Name: ${extractedProfile.name || 'N/A'}
- Skills: ${extractedProfile.skills.join(', ')}
- Experience: ${extractedProfile.experience.map((e) => `${e.title} at ${e.company} (${e.duration}): ${e.description}`).join('; ')}

Match Result:
- Match Score: ${matchResult.score}%
- Matched Skills: ${matchResult.matchedSkills.join(', ')}
- Missing Skills: ${matchResult.missingSkills.join(', ')}

Seniority Assessment:
- Level: ${seniorityAssessment?.level || 'mid'}
- Years of Experience: ${seniorityAssessment?.yearsOfExperience || 0}

Job Role:
- Title: ${jobRole.title}
- Description: ${jobRole.description}
- Required Skills: ${jobRole.requiredSkills.join(', ')}
- Preferred Skills: ${jobRole.preferredSkills?.join(', ') || 'None'}

Generate 5-8 interview questions that would be appropriate for evaluating this candidate.
      `,
    },
  ]);

  const content =
    typeof response.content === 'string'
      ? response.content
      : JSON.stringify(response.content);
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Could not parse LLM response');
  }

  const questions = JSON.parse(jsonMatch[0]) as InterviewQuestions;

  console.log(
    '[InterviewQuestionGenerator] Generated',
    questions.questions.length,
    'questions for level:',
    seniorityAssessment?.level,
  );

  return {
    interviewQuestions: questions,
  };
}
