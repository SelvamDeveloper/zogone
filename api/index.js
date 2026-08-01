import serverless from 'serverless-http';
import { createApp } from '../server/src/app.js';
import { initStore } from '../server/src/store/db.js';

const app = createApp();
const expressHandler = serverless(app);
let ready;

export default async function handler(req, res) {
  if (!ready) ready = initStore();
  await ready;

  // Keep Express routes mounted at /api/*
  if (typeof req.url === 'string' && !req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
  }

  return expressHandler(req, res);
}
