import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// Check if API key is available
const hasApiKey = process.env.GOOGLE_GENAI_API_KEY;

export const ai = hasApiKey 
  ? genkit({
      plugins: [googleAI()],
      model: 'googleai/gemini-2.5-flash',
    })
  : {
      definePrompt: () => {
        throw new Error('Google AI API key not configured');
      },
      defineFlow: () => {
        throw new Error('Google AI API key not configured');
      }
    };
