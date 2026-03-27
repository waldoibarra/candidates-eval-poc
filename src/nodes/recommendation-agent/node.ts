import type { WorkflowState, Recommendation } from '../../utils/state';
import { createModel } from '../../utils/create-model';

const model = createModel();

export async function recommendationNode(
  state: WorkflowState,
): Promise<Partial<WorkflowState>> {
  const profile = state.extractedProfile;
  const matchResult = state.matchResult;
  const seniority = state.seniorityAssessment;
  const notes = state.interviewNotes;
  const prompts = state.prompts;

  if (!profile || !matchResult || !seniority) {
    throw new Error(
      'Missing required state: profile, matchResult, and seniorityAssessment are required',
    );
  }

  if (!prompts?.recommendationAgent) {
    throw new Error('Missing required state: prompts are required');
  }

  const response = await model.invoke([
    { role: 'system', content: prompts.recommendationAgent },
    {
      role: 'user',
      content: `
Candidate Profile:
- Name: ${profile.name || 'N/A'}
- Skills: ${profile.skills.join(', ')}
- Experience: ${profile.experience.map((e) => `${e.title} at ${e.company} (${e.duration})`).join('; ')}
- Education: ${profile.education.map((e) => `${e.degree} at ${e.institution}`).join('; ')}

Match Result:
- Match Score: ${matchResult.score}%
- Is Match: ${matchResult.isMatch ? 'Yes' : 'No'}
- Reasoning: ${matchResult.reasoning}
- Matched Skills: ${matchResult.matchedSkills.join(', ')}
- Missing Skills: ${matchResult.missingSkills.join(', ')}

Seniority Assessment:
- Level: ${seniority.level}
- Years of Experience: ${seniority.yearsOfExperience}
- Reasoning: ${seniority.reasoning}

Interviewer Notes:
${notes || 'No interview notes provided.'}

Make a final hiring recommendation based on all this data.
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

  const recommendation = JSON.parse(jsonMatch[0]) as Recommendation & {
    score: number;
    strengths: string[];
    gaps: string[];
  };

  console.log('[RecommendationAgent] Final decision:', recommendation.decision);

  return {
    recommendation: {
      decision: recommendation.decision,
      summary: recommendation.summary,
    },
  };
}
