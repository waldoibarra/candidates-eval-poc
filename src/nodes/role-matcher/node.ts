import type { WorkflowState } from '../../utils/state';
import type { MatchResult } from '../../types';
import { createModel } from '../../utils/create-model';

const model = createModel();

export async function roleMatcherNode(
  state: WorkflowState,
): Promise<Partial<WorkflowState>> {
  const { extractedProfile, jobRole, prompts } = state;

  if (!extractedProfile || !jobRole) {
    throw new Error(
      'Missing required state: extractedProfile and jobRole are required',
    );
  }

  if (!prompts?.roleMatcher) {
    throw new Error('Missing required state: prompts are required');
  }

  const response = await model.invoke([
    { role: 'system', content: prompts.roleMatcher },
    {
      role: 'user',
      content: `
Candidate Profile:
- Name: ${extractedProfile.name || 'N/A'}
- Skills: ${extractedProfile.skills.join(', ')}
- Experience: ${extractedProfile.experience.map((e) => `${e.title} at ${e.company} (${e.duration})`).join('; ')}

Job Role:
- Title: ${jobRole.title}
- Description: ${jobRole.description}
- Required Skills: ${jobRole.requiredSkills.join(', ')}
- Preferred Skills: ${jobRole.preferredSkills?.join(', ') || 'None'}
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

  const matchResult = JSON.parse(jsonMatch[0]) as MatchResult;

  console.log(
    '[RoleMatcher] Match result:',
    JSON.stringify(matchResult, null, 2),
  );

  return {
    matchResult,
  };
}
