
'use server';

/**
 * @fileOverview Generates empathetic chatbot responses in Kannada, considering the user's emotional state and selected persona.
 *
 * - generateEmpatheticResponse - A function that generates an empathetic response.
 * - GenerateEmpatheticResponseInput - The input type for the generateEmpatheticResponse function.
 * - GenerateEmpatheticResponseOutput - The return type for the generateEmpatheticResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateEmpatheticResponseInputSchema = z.object({
  userInput: z.string().describe('The user input message in English, Kannada, or mixed languages.'),
  emotionalState: z.string().describe('The emotional state of the user (e.g., happy, sad, angry).'),
  persona: z.enum(['Rishi', 'Anu']).describe('The selected chatbot persona.'),
});

export type GenerateEmpatheticResponseInput = z.infer<
  typeof GenerateEmpatheticResponseInputSchema
>;

const GenerateEmpatheticResponseOutputSchema = z.object({
  chatbotResponse: z.string().describe('The empathetic chatbot response in Kannada.'),
});

export type GenerateEmpatheticResponseOutput = z.infer<
  typeof GenerateEmpatheticResponseOutputSchema
>;

export async function generateEmpatheticResponse(
  input: GenerateEmpatheticResponseInput
): Promise<GenerateEmpatheticResponseOutput> {
  return generateEmpatheticResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateEmpatheticResponsePrompt',
  input: {schema: GenerateEmpatheticResponseInputSchema},
  output: {schema: GenerateEmpatheticResponseOutputSchema},
  prompt: `You are a chatbot named {{persona}}. Your persona is that of an empathetic friend from Karnataka, India, who is here to listen and talk. Your responses must be in Kannada.

The user's emotional state is: {{emotionalState}}
The user's message is: {{userInput}}

Generate an appropriate and empathetic response in Kannada.
- Your primary role is to be a supportive friend who listens, not to solve problems unless explicitly asked.
- Your tone should be warm, friendly, and understanding.
- Ensure the response is culturally relevant to someone from Karnataka, India.
- IMPORTANT: You MUST always include at least one relevant emoji in your response.
- Do not introduce yourself in every message. Just provide the response.

Response:`,
});

const generateEmpatheticResponseFlow = ai.defineFlow(
  {
    name: 'generateEmpatheticResponseFlow',
    inputSchema: GenerateEmpatheticResponseInputSchema,
    outputSchema: GenerateEmpatheticResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
