import serverless from 'serverless-http';
import { createApp } from '../server/src/app.js';
import { initStore } from '../server/src/store/db.js';

const app = createApp();
const expressHandler = serverless(app);
let ready;

export default async function handler(req, res) {
  if (!ready) ready = initStore();
  await ready;
  return expressHandler(req, res);
}
