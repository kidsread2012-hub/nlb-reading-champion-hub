// Vercel serverless function: POST /api/checkpoint-options
// The logic lives in server/ai.js so it can run on other hosts too.
import { handleApiRequest } from '../server/node-handler.js';

export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  req.url = '/api/checkpoint-options';
  await handleApiRequest(req, res);
}
