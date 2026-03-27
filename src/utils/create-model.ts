import { ChatOpenRouter } from '@langchain/openrouter';
import 'dotenv/config';

const defaultModel = 'openrouter/free';
const apiKey = process.env.OPENROUTER_API_KEY;

if (!apiKey) {
  console.warn(
    'Warning: OPENROUTER_API_KEY not set in environment. LLM calls will fail.',
  );
}

export const createModel = (model: string = defaultModel) => {
  return new ChatOpenRouter({
    model,
    temperature: 0.7,
    apiKey: apiKey,
  });
};
