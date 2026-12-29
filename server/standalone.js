// A plain Node.js server for hosts that run a long-lived process instead of
// serverless functions (e.g. RabbitDeploy, Render, Railway, a VPS, Docker).
//
//   npm run build   # produces dist/
//   npm start       # serves dist/ and the /api routes on $PORT (default 3000)
//
// Vercel does not use this file; it uses the api/ folder instead.

import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApiRequest } from './node-handler.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.env.PORT) || 3000;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.vtt': 'text/vtt; charset=utf-8',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

async function fileFor(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  const filePath = path.resolve(root, '.' + decoded);
  if (filePath !== root && !filePath.startsWith(root + path.sep)) return null; // no escaping dist/
  try {
    const info = await stat(filePath);
    return info.isFile() ? filePath : null;
  } catch {
    return null;
  }
}

const server = http.createServer(async (req, res) => {
  try {
    if (await handleApiRequest(req, res)) return;

    const urlPath = (req.url || '/').split('?')[0];
    // Real files are served as-is; every other path gets index.html so the
    // React router can show the right page (e.g. /learning, /coach).
    const filePath = (await fileFor(urlPath)) || path.join(root, 'index.html');
    const ext = path.extname(filePath);
    res.setHeader('Content-Type', TYPES[ext] || 'application/octet-stream');
    if (urlPath.startsWith('/assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
    createReadStream(filePath)
      .on('error', () => {
        res.statusCode = 500;
        res.end('Server error');
      })
      .pipe(res);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.statusCode = 500;
    res.end('Server error');
  }
});

server.listen(port, () => {
  console.log(`NLB Reading Champion Hub running on http://localhost:${port}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('ANTHROPIC_API_KEY is not set: the AI Coach and pop quizzes will not work.');
  }
});
