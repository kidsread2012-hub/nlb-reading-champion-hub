// Connects the AI routes to Node's built-in HTTP request/response objects.
// Used by the standalone server and by the Vite dev server.

import { routes } from './ai.js';

const MAX_BODY_BYTES = 200_000;

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body; // already parsed by the host
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('Request too large'), { status: 413 });
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

/** Returns true if the request was an API call and has been answered. */
export async function handleApiRequest(req, res) {
  const path = (req.url || '').split('?')[0];
  const handler = routes[path];
  if (!handler) return false;

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    send(res, 405, { error: 'Method not allowed' });
    return true;
  }
  let body;
  try {
    body = await readJson(req);
  } catch (err) {
    send(res, err.status || 400, { error: err.status ? err.message : 'Invalid JSON' });
    return true;
  }
  const result = await handler(body);
  send(res, result.status, result.body);
  return true;
}
