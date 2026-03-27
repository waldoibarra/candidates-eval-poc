import type { WorkflowState } from '../../utils/state';
import type { ExtractedProfile } from '../../types';
import { createModel } from '../../utils/create-model';

const model = createModel();

export async function resumeEvaluatorNode(
  state: WorkflowState,
): Promise<Partial<WorkflowState>> {
  const { resume, prompts } = state;

  if (!resume) {
    throw new Error('Missing required state: resume is required');
  }

  if (!prompts?.resumeEvaluator) {
    throw new Error('Missing required state: prompts are required');
  }

  const response = await model.invoke([
    { role: 'system', content: prompts.resumeEvaluator },
    { role: 'user', content: `Resume text:\n\n${resume.rawText}` },
  ]);

  const content =
    typeof response.content === 'string'
      ? response.content
      : JSON.stringify(response.content);
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Could not parse LLM response');
  }

  const profile = JSON.parse(jsonMatch[0]) as ExtractedProfile;

  console.log(
    '[ResumeEvaluator] Extracted profile:',
    JSON.stringify(profile, null, 2),
  );

  return {
    extractedProfile: profile,
  };
}
