# Candidate Evaluation Workflow

A LangGraph.js-powered candidate evaluation system with AI agents for screening resumes, matching candidates to roles, and generating interview recommendations.

## Overview

This POC demonstrates a multi-agent workflow that:

1. **Evaluates resumes** - Extracts skills, experience, and education from raw resume text
2. **Matches candidates** - Compares candidate profile against job requirements
3. **Assesses seniority** - Determines if candidate is junior, mid, senior, or architect level
4. **Generates questions** - Creates tailored interview questions based on role and seniority
5. **Collects notes** - Optional human-in-the-loop for interviewer feedback
6. **Makes recommendations** - Produces a hire/no-hire decision with summary

## Project Structure

```
src/
├── agent.ts              # Graph construction and run function
├── index.ts              # Entry point with demo data
├── types.ts              # TypeScript interfaces
├── assets/
│   ├── resume.md         # Sample resume
│   └── job-role.md       # Sample job role
├── nodes/                # Each agent in its own directory
│   ├── resume-evaluator/
│   ├── role-matcher/
│   ├── seniority-checker/
│   ├── interview-question-generator/
│   ├── interview-notes-prompt/
│   └── recommendation-agent/
└── utils/
    ├── create-model.ts   # LLM model factory
    ├── prompts.ts        # Async prompt loader
    └── state.ts          # State definition
```

## Setup

```bash
npm install
```

Create a `.env` file with your OpenRouter API key:

```
OPENROUTER_API_KEY=your_api_key_here
```

## Usage

```bash
npm run dev
```

### Programmatic Usage

```typescript
import { runCandidateEvaluation } from './agent';

const result = await runCandidateEvaluation(
  { rawText: resumeText },
  { title: 'Full Stack Developer', description: '...', requiredSkills: [...], preferredSkills: [...] },
  'Interview notes...',
  { promptForNotes: false } // set true to prompt in terminal
);

console.log(result.recommendation);
```

## Workflow

```
START → resumeEvaluator → roleMatcher
                           ↓
              [isMatch?] ─┬─ YES → seniorityChecker → interviewQuestionGenerator → recommendation → END
                          └─ NO  → END
```

## Tech Stack

- **LangGraph.js** - Multi-agent workflow orchestration
- **LangChain** - LLM integrations
- **OpenRouter** - AI model provider (uses free models by default)
- **TypeScript** - Type safety
