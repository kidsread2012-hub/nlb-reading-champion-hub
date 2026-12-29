// Public service API for the app.
//
// Pages and components import everything they need from here:
//   import { content, assessment, getAssessments } from '@/services';
//
// The adapter reads content from /content and scores assessments in the browser. To use a different
// backend (e.g. a database), write a replacement adapter with the same surface
// (content, assessment, files) and point this file at it — no page code
// needs to change.
//
// The device-local progress store is re-exported by name so existing call
// sites keep working; swap it for a server-backed store by replacing this
// re-export.

export { content, assessment, files } from './appAdapter';
export * from './localProgress';
export * from './hubProgress';
export * from './savedSounds';
