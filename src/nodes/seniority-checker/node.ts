import type { WorkflowState } from '../../utils/state';
import type { SeniorityAssessment } from '../../types';
import { createModel } from '../../utils/create-model';

const model = createModel();

export async function seniorityCheckerNode(
  state: WorkflowState,
): Promise<Partial<WorkflowState>> {
  const { extractedProfile, jobRole, prompts } = state;

  if (!extractedProfile || !jobRole) {
    throw new Error(
      'Missing required state: extractedProfile and jobRole are required',
    );
  }

  if (!prompts?.seniorityChecker) {
    throw new Error('Missing required state: prompts are required');
  }

  const response = await model.invoke([
    { role: 'system', content: prompts.seniorityChecker },
    {
      role: 'user',
      content: `
Candidate Profile:
- Name: ${extractedProfile.name || 'N/A'}
- Skills: ${extractedProfile.skills.join(', ')}
- Experience: ${extractedProfile.experience.map((e) => `${e.title} at ${e.company} (${e.duration}): ${e.description}`).join('; ')}
- Education: ${extractedProfile.education.map((e) => `${e.degree} at ${e.institution} (${e.year})`).join('; ')}

Job Role:
- Title: ${jobRole?.title || 'N/A'}
- Description: ${jobRole?.description || 'N/A'}
- Required Skills: ${jobRole?.requiredSkills.join(', ') || 'None'}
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

  const assessment = JSON.parse(jsonMatch[0]) as SeniorityAssessment;

  console.log(
    '[SeniorityChecker] Assessment:',
    JSON.stringify(assessment, null, 2),
  );

  return {
    seniorityAssessment: assessment,
  };
}
