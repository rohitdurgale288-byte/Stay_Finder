import { initialProperties } from '../src/data.js';
import { createOpenAIProvider, recommendWithProvider } from './aiService.js';

const args = process.argv.slice(2);
const live = args.includes('--live');
const question = args.filter(a => a !== '--live').join(' ');
if (!question) {
  console.error('Usage: npm run assistant -- "Find PGs with meals" [--live]');
  process.exitCode = 1;
} else {
  try {
    const reply = await recommendWithProvider({question, properties:initialProperties}, live ? createOpenAIProvider() : null);
    console.log(JSON.stringify(reply, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
