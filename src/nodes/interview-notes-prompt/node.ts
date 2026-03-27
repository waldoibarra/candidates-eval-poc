import * as readline from 'readline';
import type { WorkflowState } from '../../utils/state';

export const MOCK_INTERVIEW_NOTES = `The candidate demonstrated strong technical skills during the interview.
They were able to explain microservices architecture in detail and showed good understanding of CI/CD pipelines. Some concerns about their experience with AWS and Kubernetes - they have used Docker but not at scale. Good communication skills and seemed eager to learn. Would recommend for hire with some on-the-job training for cloud technologies.`;

export async function interviewNotesPromptNode(
  state: WorkflowState,
): Promise<Partial<WorkflowState>> {
  const shouldPrompt = state.promptForNotes === true;

  if (state.interviewNotes && state.interviewNotes.trim().length > 0) {
    console.log(
      '[InterviewNotesPrompt] Notes already provided, using existing notes',
    );
    return { interviewNotes: state.interviewNotes };
  }

  if (!shouldPrompt) {
    console.log('[InterviewNotesPrompt] Prompt disabled, using mock notes');
    return { interviewNotes: MOCK_INTERVIEW_NOTES };
  }

  console.log('[InterviewNotesPrompt] Prompting user for interview notes...');

  const notes = await promptForNotes();

  return { interviewNotes: notes };
}

function promptForNotes(): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    console.log(
      '\n--- Please enter interview notes (or press Enter to use mock notes) ---\n',
    );

    rl.question('> ', (answer) => {
      rl.close();
      if (answer && answer.trim().length > 0) {
        resolve(answer.trim());
      } else {
        console.log('[InterviewNotesPrompt] Empty input, using mock notes');
        resolve(MOCK_INTERVIEW_NOTES);
      }
    });

    setTimeout(() => {
      console.log('[InterviewNotesPrompt] Timeout, using mock notes');
      rl.close();
      resolve(MOCK_INTERVIEW_NOTES);
    }, 30_000);
  });
}
