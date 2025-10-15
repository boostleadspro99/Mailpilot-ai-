import { config } from 'dotenv';
config();

import '@/ai/flows/generate-draft-responses.ts';
import '@/ai/flows/categorize-incoming-emails.ts';