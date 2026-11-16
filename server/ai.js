// AI features (Coach chat + checkpoint pop-quiz options), written as plain
// functions that take a request body and return { status, body }.
//
// Nothing here knows which host it runs on. Thin wrappers call these:
//   - api/*.js           → Vercel serverless functions
//   - server/standalone.js → plain Node server (RabbitDeploy, Render, a VPS…)
//   - vite.config.js     → local development (`npm run dev`)
//
// Needs the ANTHROPIC_API_KEY environment variable. Optionally set
// ANTHROPIC_MODEL to use a different Claude model.

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod/v4'; // the SDK's schema helper needs the v4 API
import { buildCoachSystemPrompt } from '../shared/coachPrompts.js';
import { buildCheckpointPrompt } from '../shared/checkpointPrompts.js';
import { createRequire } from 'node:module';

// The coach's knowledge base (kidsREAD programme materials). Edit
// content/coach-knowledge.json to change what the coach knows.
const coachKnowledge = createRequire(import.meta.url)('../content/coach-knowledge.json');

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

// If Claude declines a request, the API retries it on a recommended fallback
// model instead of returning nothing.
const FALLBACK = {
  betas: ['server-side-fallback-2026-07-01'],
  fallbacks: 'default',
};

const KNOWLEDGE_TEXT = coachKnowledge
  .map((r) => `### ${r.title}\nSource: ${r.source || 'N/A'} | Category: ${r.category}\n${r.content}`)
  .join('\n\n---\n\n');

let client;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    const err = new Error('ANTHROPIC_API_KEY is not set on the server.');
    err.status = 503;
    throw err;
  }
  client ??= new Anthropic();
  return client;
}

function errorResponse(error) {
  console.error('[ai]', error);
  if (error.status === 503) return { status: 503, body: { error: error.message } };
  if (error instanceof Anthropic.RateLimitError) {
    return { status: 429, body: { error: 'The AI service is busy. Please try again in a moment.' } };
  }
  if (error instanceof Anthropic.AuthenticationError) {
    return { status: 500, body: { error: 'The AI service key is invalid. Check ANTHROPIC_API_KEY.' } };
  }
  return { status: 500, body: { error: 'The AI service could not respond. Please try again.' } };
}

/** Turn the client's conversation history into valid alternating API turns. */
function toMessages(history, message) {
  const turns = [];
  for (const msg of (Array.isArray(history) ? history : []).slice(-10)) {
    const role = msg?.role === 'user' ? 'user' : 'assistant';
    const text = typeof msg?.content === 'string' ? msg.content.trim() : '';
    if (!text) continue;
    if (turns.length === 0 && role === 'assistant') {
      // The API needs the conversation to start with the volunteer.
      turns.push({ role: 'user', content: '(Session started.)' });
    }
    turns.push({ role, content: text });
  }
  turns.push({ role: 'user', content: message });
  return turns;
}

function textOf(response) {
  return response.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim();
}

export async function chatWithCoach(body = {}) {
  const { message, conversation_history, assessment_context, practice_context } = body;
  if (!message || typeof message !== 'string') {
    return { status: 400, body: { error: 'Message is required' } };
  }
  try {
    const system = buildCoachSystemPrompt(assessment_context, practice_context, KNOWLEDGE_TEXT);
    const response = await getClient().beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      output_config: { effort: 'medium' },
      // The knowledge base makes the system prompt large; caching it makes
      // follow-up messages cheaper and faster.
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages: toMessages(conversation_history, message),
      ...FALLBACK,
    });

    if (response.stop_reason === 'refusal') {
      return {
        status: 200,
        body: {
          response:
            "I can't help with that one. If this is about a child's safety or wellbeing, please contact the kidsREAD team at kidsread@nlb.gov.sg.",
        },
      };
    }
    return { status: 200, body: { response: textOf(response) } };
  } catch (error) {
    return errorResponse(error);
  }
}

const CheckpointOptions = z.object({
  options: z.array(z.object({ text: z.string(), is_recommended: z.boolean() })),
  explanation: z.string(),
});

export async function generateCheckpointOptions(body = {}) {
  const { prompt, model_answer } = body;
  if (!prompt || !model_answer) {
    return { status: 400, body: { error: 'prompt and model_answer are required' } };
  }
  try {
    const response = await getClient().beta.messages.parse({
      model: MODEL,
      max_tokens: 4000,
      output_config: { effort: 'low', format: betaZodOutputFormat(CheckpointOptions) },
      messages: [{ role: 'user', content: buildCheckpointPrompt(prompt, model_answer) }],
      ...FALLBACK,
    });

    const data = response.parsed_output;
    if (response.stop_reason === 'refusal' || !data || data.options.length === 0) {
      return { status: 502, body: { error: 'Could not generate quiz options. Please try again.' } };
    }
    return { status: 200, body: data };
  } catch (error) {
    return errorResponse(error);
  }
}

/** Route table shared by every host wrapper. */
export const routes = {
  '/api/chat-with-coach': chatWithCoach,
  '/api/checkpoint-options': generateCheckpointOptions,
};
