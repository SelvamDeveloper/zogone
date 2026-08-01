import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createApp } from './app.js';
import { initStore } from './store/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

await initStore();
const app = createApp();

app.listen(PORT, () => {
  console.log(`Zogone API listening on http://localhost:${PORT}`);
});
